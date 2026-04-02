import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { compare, hash } from 'bcrypt';
import { User, UserDocument } from '../users/schemas/user.schema';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';

/**
 * AuthService
 * ───────────
 * Handles user registration and login against MongoDB.
 *
 * Password Hashing:
 *  - bcrypt with cost factor 12 (strong enough for production)
 *
 * Token Strategy:
 *  - Issues a signed JWT (HS256) that expires in JWT_EXPIRES_IN
 *  - Payload: { sub: userId, email, role }
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
  ) {}

  // ────────────────────────────────────────────────────────────────────────
  // REGISTER
  // ────────────────────────────────────────────────────────────────────────

  /**
   * Creates a new user account.
   * - Validates uniqueness of the email (throws 409 if duplicate)
   * - Hashes password with bcrypt cost-12
   * - Assigns default role 'employee' (can be changed by an admin later)
   * - Returns a signed JWT token pair
   */
  async register(dto: {
    fullName: string;
    email: string;
    password: string;
    role?: 'admin' | 'manager' | 'employee';
  }) {
    // Check for duplicate email (also enforced by DB unique index)
    const existing = await this.userModel
      .findOne({ email: dto.email.toLowerCase() })
      .lean();

    if (existing) {
      throw new ConflictException(
        `An account with email '${dto.email}' already exists.`,
      );
    }

    // Hash password with a strong cost factor
    const passwordHash = await hash(dto.password, 12);

    let user: UserDocument;
    try {
      user = await this.userModel.create({
        fullName: dto.fullName,
        email: dto.email.toLowerCase(),
        passwordHash,
        role: dto.role ?? 'employee',
        isActive: true,
      });
    } catch (err: unknown) {
      // Handle rare race-condition duplicate key error from DB index
      if ((err as { code?: number }).code === 11000) {
        throw new ConflictException(
          `An account with email '${dto.email}' already exists.`,
        );
      }
      this.logger.error('User creation failed', err);
      throw new InternalServerErrorException(
        'Failed to create account. Please try again.',
      );
    }

    this.logger.log(`New user registered: ${user.email} (${user._id})`);
    return this.issueTokens(user);
  }

  // ────────────────────────────────────────────────────────────────────────
  // LOGIN
  // ────────────────────────────────────────────────────────────────────────

  /**
   * Validates credentials and issues a JWT.
   * - Uses a generic "Invalid credentials" message to avoid user enumeration
   * - Checks isActive flag to block suspended accounts
   */
  async login(email: string, password: string) {
    // We must explicitly select passwordHash because it has { select: false }
    const user = await this.userModel
      .findOne({ email: email.toLowerCase() })
      .select('+passwordHash')
      .exec();

    if (!user) {
      // Generic message prevents user enumeration attacks
      throw new UnauthorizedException('Invalid email or password.');
    }

    if (!user.isActive) {
      throw new UnauthorizedException(
        'Your account has been suspended. Contact your administrator.',
      );
    }

    const isPasswordValid = await compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    this.logger.log(`User logged in: ${user.email} (${user._id})`);
    return this.issueTokens(user);
  }

  // ────────────────────────────────────────────────────────────────────────
  // HELPERS
  // ────────────────────────────────────────────────────────────────────────

  /**
   * Builds the JWT payload and signs the token.
   * Returns { accessToken, tokenType, expiresIn, user }
   */
  private issueTokens(user: UserDocument) {
    if (!user._id) {
      throw new BadRequestException('User document missing _id');
    }

    const payload: JwtPayload = {
      sub: (user._id as { toString(): string }).toString(),
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      tokenType: 'Bearer',
      user: {
        id: payload.sub,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        companyId: user.companyId?.toString() ?? null,
      },
    };
  }

  // ────────────────────────────────────────────────────────────────────────
  // CHANGE PASSWORD
  // ────────────────────────────────────────────────────────────────────────

  /**
   * Allows an authenticated user to change their own password.
   * - Verifies the current password before allowing the change
   * - Re-hashes the new password with bcrypt cost-12
   * - Generic error messages prevent information leakage
   *
   * @param userId      - Authenticated user's MongoDB _id (from JWT)
   * @param oldPassword - Plain-text current password for verification
   * @param newPassword - Plain-text new password (min 8 chars enforced by controller DTO)
   */
  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    // Fetch the user including their password hash
    const user = await this.userModel
      .findById(userId)
      .select('+passwordHash')
      .exec();

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    // Verify the current password
    const isOldPasswordValid = await compare(oldPassword, user.passwordHash);
    if (!isOldPasswordValid) {
      throw new UnauthorizedException(
        'Current password is incorrect.',
      );
    }

    // Prevent re-using the same password
    const isSamePassword = await compare(newPassword, user.passwordHash);
    if (isSamePassword) {
      throw new BadRequestException(
        'New password must be different from the current password.',
      );
    }

    // Hash and persist the new password
    const newHash = await hash(newPassword, 12);
    await this.userModel.findByIdAndUpdate(userId, {
      $set: { passwordHash: newHash },
    });

    this.logger.log(`Password changed for user ${userId}`);
    return { message: 'Password changed successfully.' };
  }
}
