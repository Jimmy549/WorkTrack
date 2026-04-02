import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';

/**
 * UsersService
 * ────────────
 * CRUD operations for User documents.
 * All write operations are protected by RBAC at the controller level.
 */
@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  // ────────────────────────────────────────────────────────────────────────
  // READ
  // ────────────────────────────────────────────────────────────────────────

  /**
   * Returns all users in a given company.
   * Passwords are never returned (select: false on schema).
   *
   * @param companyId - MongoDB ObjectId string of the company
   * @param page      - 1-based page number (default 1)
   * @param limit     - Items per page (default 20, max 100)
   */
  async findByCompany(companyId: string, page = 1, limit = 20) {
    const safeLimit = Math.min(limit, 100);
    const skip = (page - 1) * safeLimit;

    const [users, total] = await Promise.all([
      this.userModel
        .find({ companyId: new Types.ObjectId(companyId), isActive: true })
        .select('-passwordHash')
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      this.userModel.countDocuments({
        companyId: new Types.ObjectId(companyId),
        isActive: true,
      }),
    ]);

    return {
      data: users,
      meta: { total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) },
    };
  }

  /**
   * Find a user by their email address.
   * Used internally by AuthService and JwtStrategy.
   */
  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({ email: email.toLowerCase() })
      .select('+passwordHash')
      .exec();
  }

  /**
   * Find a user by their MongoDB _id.
   * Throws 404 if not found.
   */
  async findById(id: string): Promise<UserDocument> {
    const user = await this.userModel.findById(id).select('-passwordHash').exec();
    if (!user) {
      throw new NotFoundException(`User with id '${id}' not found.`);
    }
    return user;
  }

  // ────────────────────────────────────────────────────────────────────────
  // UPDATE
  // ────────────────────────────────────────────────────────────────────────

  /**
   * Update user profile fields (fullName, avatarUrl).
   * A user can only update their own profile unless they are an admin.
   */
  async updateProfile(
    targetUserId: string,
    requester: JwtPayload,
    updates: { fullName?: string; avatarUrl?: string },
  ) {
    // Non-admins can only edit their own profile
    if (requester.role !== 'admin' && requester.sub !== targetUserId) {
      throw new ForbiddenException(
        'You are not allowed to edit another user\'s profile.',
      );
    }

    const updated = await this.userModel
      .findByIdAndUpdate(targetUserId, { $set: updates }, { new: true })
      .select('-passwordHash')
      .lean();

    if (!updated) {
      throw new NotFoundException(`User with id '${targetUserId}' not found.`);
    }

    this.logger.log(`Profile updated for user ${targetUserId}`);
    return updated;
  }

  /**
   * Change a user's role (admin-only operation).
   */
  async changeRole(
    targetUserId: string,
    newRole: 'admin' | 'manager' | 'employee',
  ) {
    const updated = await this.userModel
      .findByIdAndUpdate(
        targetUserId,
        { $set: { role: newRole } },
        { new: true },
      )
      .select('-passwordHash')
      .lean();

    if (!updated) {
      throw new NotFoundException(`User with id '${targetUserId}' not found.`);
    }

    this.logger.log(`Role changed to '${newRole}' for user ${targetUserId}`);
    return updated;
  }

  /**
   * Soft-delete: deactivate a user account (admin-only).
   * Preserves all historical data (time entries, screenshots, etc.).
   */
  async deactivate(targetUserId: string) {
    const updated = await this.userModel
      .findByIdAndUpdate(
        targetUserId,
        { $set: { isActive: false } },
        { new: true },
      )
      .select('-passwordHash')
      .lean();

    if (!updated) {
      throw new NotFoundException(`User with id '${targetUserId}' not found.`);
    }

    this.logger.warn(`User account deactivated: ${targetUserId}`);
    return { message: 'User account deactivated successfully.' };
  }
}
