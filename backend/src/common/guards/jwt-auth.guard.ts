import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JsonWebTokenError, TokenExpiredError } from '@nestjs/jwt';

/**
 * JwtAuthGuard
 * ─────────────
 * Extends Passport's built-in JWT guard.
 * Attaches the validated JWT payload to `request.user`.
 *
 * Throws:
 *  - 401 UnauthorizedException when token is missing, expired, or invalid.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  /**
   * Override canActivate so we can provide cleaner error messages
   * instead of Passport's generic 401.
   */
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  /**
   * handleRequest is called by Passport after the JWT strategy resolves.
   * We override it to throw typed NestJS exceptions with descriptive messages.
   */
  handleRequest<TUser>(
    err: unknown,
    user: TUser,
    info: unknown,
  ): TUser {
    if (info instanceof TokenExpiredError) {
      throw new UnauthorizedException(
        'Access token has expired. Please login again.',
      );
    }
    if (info instanceof JsonWebTokenError) {
      throw new UnauthorizedException(
        'Access token is malformed or invalid.',
      );
    }
    if (err || !user) {
      throw new UnauthorizedException(
        'Authentication required. Please provide a valid Bearer token.',
      );
    }
    return user;
  }
}
