import {
  Logger,
  UseGuards,
} from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';

/**
 * SocketGateway
 * ─────────────
 * Real-time WebSocket gateway for WorkTrackPro.
 *
 * Namespace: /tracking
 *
 * Events (Client → Server):
 *  - heartbeat        : Keep-alive ping with user context
 *  - timer:start      : User started a timer
 *  - timer:stop       : User stopped a timer
 *  - activity:update  : Desktop agent sending activity snapshot
 *  - user:join-room   : Join a company/team room for broadcasts
 *
 * Events (Server → Client):
 *  - heartbeat:ack    : Ack of the heartbeat
 *  - timer:started    : Broadcast to company room when someone starts a timer
 *  - timer:stopped    : Broadcast to company room when someone stops a timer
 *  - activity:updated : Broadcast activity snapshot to admin room
 *  - user:online      : User came online (broadcast to company room)
 *  - user:offline     : User went offline (broadcast to company room)
 *  - error            : Error message for the client
 */
@WebSocketGateway({
  namespace: '/tracking',
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:3000'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
})
export class SocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(SocketGateway.name);

  /** Map of socketId → { userId, companyId } for disconnect cleanup */
  private connectedUsers = new Map<
    string,
    { userId: string; companyId?: string }
  >();

  @WebSocketServer()
  server!: Server;

  constructor(private readonly jwtService: JwtService) {}

  // ── Lifecycle ─────────────────────────────────────────────────────────────

  afterInit() {
    this.logger.log('✅ WebSocket gateway initialized at /tracking');
  }

  async handleConnection(client: Socket) {
    try {
      // Extract and verify JWT from handshake
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        client.emit('error', { message: 'Missing authentication token.' });
        client.disconnect(true);
        return;
      }

      const payload = this.jwtService.verify<{ sub: string; email: string; role: string }>(
        token,
        { secret: process.env.JWT_SECRET ?? 'dev-secret' },
      );

      // Store user context for later use
      this.connectedUsers.set(client.id, { userId: payload.sub });
      this.logger.log(`Client connected: ${client.id} (user=${payload.sub})`);
    } catch {
      this.logger.warn(`Rejected connection: ${client.id} (invalid JWT)`);
      client.emit('error', { message: 'Invalid or expired token.' });
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    const ctx = this.connectedUsers.get(client.id);
    if (ctx) {
      // Notify company room that user went offline
      if (ctx.companyId) {
        client.to(`company:${ctx.companyId}`).emit('user:offline', {
          userId: ctx.userId,
          at: new Date().toISOString(),
        });
      }
      this.connectedUsers.delete(client.id);
      this.logger.log(`Client disconnected: ${client.id} (user=${ctx.userId})`);
    }
  }

  // ── Messages ──────────────────────────────────────────────────────────────

  /**
   * heartbeat
   * Client sends this every ~30 seconds to keep the connection alive.
   */
  @SubscribeMessage('heartbeat')
  handleHeartbeat(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { userId: string; status: string },
  ) {
    this.logger.debug(`Heartbeat: user=${payload.userId} status=${payload.status}`);
    client.emit('heartbeat:ack', { ok: true, at: new Date().toISOString() });
  }

  /**
   * user:join-room
   * Called after connecting to join the user's company/team rooms.
   * Enables company-wide real-time broadcasts.
   */
  @SubscribeMessage('user:join-room')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { companyId: string; teamId?: string },
  ) {
    const ctx = this.connectedUsers.get(client.id);
    if (!ctx) return;

    // Join company room
    void client.join(`company:${payload.companyId}`);
    ctx.companyId = payload.companyId;

    // Optionally join team room
    if (payload.teamId) {
      void client.join(`team:${payload.teamId}`);
    }

    // Announce presence to the company room
    client.to(`company:${payload.companyId}`).emit('user:online', {
      userId: ctx.userId,
      at: new Date().toISOString(),
    });

    client.emit('room:joined', {
      companyRoom: `company:${payload.companyId}`,
      teamRoom: payload.teamId ? `team:${payload.teamId}` : null,
    });

    this.logger.log(
      `User ${ctx.userId} joined company:${payload.companyId} room`,
    );
  }

  /**
   * timer:start
   * Broadcast to company room when a user starts their timer.
   */
  @SubscribeMessage('timer:start')
  handleTimerStart(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    payload: {
      userId: string;
      taskId: string;
      projectId: string;
      entryId: string;
      startedAt: string;
    },
  ) {
    const ctx = this.connectedUsers.get(client.id);
    if (ctx?.companyId) {
      // Broadcast to all others in the company room (not back to sender)
      client.to(`company:${ctx.companyId}`).emit('timer:started', {
        ...payload,
        broadcastAt: new Date().toISOString(),
      });
    }
    client.emit('timer:start:ack', { ok: true, entryId: payload.entryId });
  }

  /**
   * timer:stop
   * Broadcast to company room when a user stops their timer.
   */
  @SubscribeMessage('timer:stop')
  handleTimerStop(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    payload: {
      userId: string;
      entryId: string;
      durationSeconds: number;
      stoppedAt: string;
    },
  ) {
    const ctx = this.connectedUsers.get(client.id);
    if (ctx?.companyId) {
      client.to(`company:${ctx.companyId}`).emit('timer:stopped', {
        ...payload,
        broadcastAt: new Date().toISOString(),
      });
    }
    client.emit('timer:stop:ack', { ok: true, entryId: payload.entryId });
  }

  /**
   * activity:update
   * Desktop agent sends an activity snapshot every ~60 seconds.
   * Broadcasts to admin room for live monitoring.
   */
  @SubscribeMessage('activity:update')
  handleActivityUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    payload: {
      userId: string;
      activityPercent: number;
      activeApp?: string;
      keystrokeCount?: number;
      mouseEventCount?: number;
      recordedAt: string;
    },
  ) {
    const ctx = this.connectedUsers.get(client.id);
    if (ctx?.companyId) {
      // Broadcast to admin-only room (admins can join 'company:cid:admin' room)
      this.server
        .to(`company:${ctx.companyId}:admin`)
        .emit('activity:updated', {
          ...payload,
          broadcastAt: new Date().toISOString(),
        });
    }
    client.emit('activity:ack', { ok: true });
  }

  // ── Server-side broadcast helpers ─────────────────────────────────────────

  /**
   * Emit an event to all sockets in a company room.
   * Called from other services (e.g. TimeEntriesService) after DB updates.
   */
  broadcastToCompany(companyId: string, event: string, data: unknown) {
    this.server.to(`company:${companyId}`).emit(event, data);
  }

  /**
   * Emit an event to all sockets in a team room.
   */
  broadcastToTeam(teamId: string, event: string, data: unknown) {
    this.server.to(`team:${teamId}`).emit(event, data);
  }
}
