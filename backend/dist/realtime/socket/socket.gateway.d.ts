import { Server, Socket } from 'socket.io';
export declare class SocketGateway {
    private readonly logger;
    server: Server;
    handleHeartbeat(client: Socket, payload: {
        userId: string;
        status: string;
    }): void;
}
