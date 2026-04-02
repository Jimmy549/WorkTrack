import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SocketGateway } from './socket/socket.gateway';

/**
 * RealtimeModule
 * ───────────────
 * Registers the Socket.IO WebSocket gateway.
 *
 * JwtModule is imported here so the SocketGateway can verify
 * the Bearer token supplied during WebSocket handshake.
 */
@Module({
  imports: [
    ConfigModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      useFactory: (config: ConfigService): any => ({
        secret: config.get<string>('JWT_SECRET') ?? 'dev-secret',
        signOptions: {
          expiresIn: config.get<string>('JWT_EXPIRES_IN') ?? '7d',
        },
      }),
    }),
  ],
  providers: [SocketGateway],
  exports: [SocketGateway],
})
export class RealtimeModule {}
