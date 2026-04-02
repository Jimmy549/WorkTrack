"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var SocketGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocketGateway = void 0;
const common_1 = require("@nestjs/common");
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const jwt_1 = require("@nestjs/jwt");
let SocketGateway = SocketGateway_1 = class SocketGateway {
    jwtService;
    logger = new common_1.Logger(SocketGateway_1.name);
    connectedUsers = new Map();
    server;
    constructor(jwtService) {
        this.jwtService = jwtService;
    }
    afterInit() {
        this.logger.log('✅ WebSocket gateway initialized at /tracking');
    }
    async handleConnection(client) {
        try {
            const token = client.handshake.auth?.token ||
                client.handshake.headers?.authorization?.replace('Bearer ', '');
            if (!token) {
                client.emit('error', { message: 'Missing authentication token.' });
                client.disconnect(true);
                return;
            }
            const payload = this.jwtService.verify(token, { secret: process.env.JWT_SECRET ?? 'dev-secret' });
            this.connectedUsers.set(client.id, { userId: payload.sub });
            this.logger.log(`Client connected: ${client.id} (user=${payload.sub})`);
        }
        catch {
            this.logger.warn(`Rejected connection: ${client.id} (invalid JWT)`);
            client.emit('error', { message: 'Invalid or expired token.' });
            client.disconnect(true);
        }
    }
    handleDisconnect(client) {
        const ctx = this.connectedUsers.get(client.id);
        if (ctx) {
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
    handleHeartbeat(client, payload) {
        this.logger.debug(`Heartbeat: user=${payload.userId} status=${payload.status}`);
        client.emit('heartbeat:ack', { ok: true, at: new Date().toISOString() });
    }
    handleJoinRoom(client, payload) {
        const ctx = this.connectedUsers.get(client.id);
        if (!ctx)
            return;
        void client.join(`company:${payload.companyId}`);
        ctx.companyId = payload.companyId;
        if (payload.teamId) {
            void client.join(`team:${payload.teamId}`);
        }
        client.to(`company:${payload.companyId}`).emit('user:online', {
            userId: ctx.userId,
            at: new Date().toISOString(),
        });
        client.emit('room:joined', {
            companyRoom: `company:${payload.companyId}`,
            teamRoom: payload.teamId ? `team:${payload.teamId}` : null,
        });
        this.logger.log(`User ${ctx.userId} joined company:${payload.companyId} room`);
    }
    handleTimerStart(client, payload) {
        const ctx = this.connectedUsers.get(client.id);
        if (ctx?.companyId) {
            client.to(`company:${ctx.companyId}`).emit('timer:started', {
                ...payload,
                broadcastAt: new Date().toISOString(),
            });
        }
        client.emit('timer:start:ack', { ok: true, entryId: payload.entryId });
    }
    handleTimerStop(client, payload) {
        const ctx = this.connectedUsers.get(client.id);
        if (ctx?.companyId) {
            client.to(`company:${ctx.companyId}`).emit('timer:stopped', {
                ...payload,
                broadcastAt: new Date().toISOString(),
            });
        }
        client.emit('timer:stop:ack', { ok: true, entryId: payload.entryId });
    }
    handleActivityUpdate(client, payload) {
        const ctx = this.connectedUsers.get(client.id);
        if (ctx?.companyId) {
            this.server
                .to(`company:${ctx.companyId}:admin`)
                .emit('activity:updated', {
                ...payload,
                broadcastAt: new Date().toISOString(),
            });
        }
        client.emit('activity:ack', { ok: true });
    }
    broadcastToCompany(companyId, event, data) {
        this.server.to(`company:${companyId}`).emit(event, data);
    }
    broadcastToTeam(teamId, event, data) {
        this.server.to(`team:${teamId}`).emit(event, data);
    }
};
exports.SocketGateway = SocketGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], SocketGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('heartbeat'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], SocketGateway.prototype, "handleHeartbeat", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('user:join-room'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], SocketGateway.prototype, "handleJoinRoom", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('timer:start'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], SocketGateway.prototype, "handleTimerStart", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('timer:stop'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], SocketGateway.prototype, "handleTimerStop", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('activity:update'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], SocketGateway.prototype, "handleActivityUpdate", null);
exports.SocketGateway = SocketGateway = SocketGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        namespace: '/tracking',
        cors: {
            origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:3000'],
            credentials: true,
        },
        transports: ['websocket', 'polling'],
    }),
    __metadata("design:paramtypes", [jwt_1.JwtService])
], SocketGateway);
//# sourceMappingURL=socket.gateway.js.map