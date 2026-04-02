import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtPayload } from '../../../common/interfaces/jwt-payload.interface';
import { User, UserDocument } from '../../users/schemas/user.schema';

/**
 * JwtStrategy
 * ───────────
 * Passport strategy registered under the name 'jwt'.
 * Used by JwtAuthGuard to validate the Bearer token on every
 * protected route.
 *
 * Flow:
 *  1. Extract Bearer token from Authorization header
 *  2. Verify signature using JWT_SECRET
 *  3. Call validate() with the decoded payload
 *  4. The return value is set on request.user
 *
 * We re-query the DB in validate() to ensure the user still exists
 * and is active (handles token revocation via isActive flag).
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {
    super({
      // Extract token from: Authorization: Bearer <token>
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // Passport will reject expired tokens before validate() is called
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET') ?? 'dev-secret',
    });
  }

  /**
   * Called by Passport after the token signature is verified.
   * Must return the user payload object (set on request.user)
   * or throw UnauthorizedException.
   *
   * @param payload - Decoded JWT payload ({ sub, email, role })
   */
  async validate(payload: JwtPayload): Promise<JwtPayload> {
    // Re-validate user existence and active status on every request
    const user = await this.userModel
      .findById(payload.sub)
      .select('isActive role')
      .lean();

    if (!user) {
      throw new UnauthorizedException(
        'User account no longer exists. Please register again.',
      );
    }

    if (!user.isActive) {
      throw new UnauthorizedException(
        'Your account has been suspended. Please contact your administrator.',
      );
    }

    // Return the enriched payload that will be set on request.user
    return {
      sub: payload.sub,
      email: payload.email,
      role: user.role,
    };
  }
}
