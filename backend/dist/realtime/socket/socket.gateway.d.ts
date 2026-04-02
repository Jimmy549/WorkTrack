import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
export declare class SocketGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    private readonly jwtService;
    private readonly logger;
    private connectedUsers;
    server: Server;
    constructor(jwtService: JwtService);
    afterInit(): void;
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    handleHeartbeat(client: Socket, payload: {
        userId: string;
        status: string;
    }): void;
    handleJoinRoom(client: Socket, payload: {
        companyId: string;
        teamId?: string;
    }): void;
    handleTimerStart(client: Socket, payload: {
        userId: string;
        taskId: string;
        projectId: string;
        entryId: string;
        startedAt: string;
    }): void;
    handleTimerStop(client: Socket, payload: {
        userId: string;
        entryId: string;
        durationSeconds: number;
        stoppedAt: string;
    }): void;
    handleActivityUpdate(client: Socket, payload: {
        userId: string;
        activityPercent: number;
        activeApp?: string;
        keystrokeCount?: number;
        mouseEventCount?: number;
        recordedAt: string;
    }): void;
    broadcastToCompany(companyId: string, event: string, data: unknown): void;
    broadcastToTeam(teamId: string, event: string, data: unknown): void;
}
