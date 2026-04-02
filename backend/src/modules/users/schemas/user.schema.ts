import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * User Schema
 * ───────────
 * Stores authentication credentials and profile data.
 * Passwords are stored as bcrypt hashes — NEVER plain text.
 *
 * Indexes:
 *  - email  : unique (enforced at DB level)
 *  - companyId : for fast lookup of all users in a company
 */
export type UserDocument = User & Document;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ required: true, trim: true })
  fullName!: string;

  /** Unique email used as login identity. Stored in lowercase. */
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  /** bcrypt hash of the user's password (cost factor 12) */
  @Prop({ required: true, select: false })
  passwordHash!: string;

  /**
   * RBAC role:
   *  - admin   : company owner, full access
   *  - manager : can view all team data, manage projects
   *  - employee: can only see their own data
   */
  @Prop({
    required: true,
    enum: ['admin', 'manager', 'employee'],
    default: 'employee',
  })
  role!: 'admin' | 'manager' | 'employee';

  /** Reference to the company this user belongs to (null for new admins) */
  @Prop({ type: Types.ObjectId, ref: 'Company', index: true })
  companyId?: Types.ObjectId;

  /** Soft-delete / suspension flag */
  @Prop({ default: true })
  isActive!: boolean;

  /** URL to the user's avatar image (stored in Cloudinary) */
  @Prop({ default: null })
  avatarUrl?: string;

  // createdAt & updatedAt are auto-added by { timestamps: true }
}

export const UserSchema = SchemaFactory.createForClass(User);

/**
 * Compound index: quickly find active users in a company.
 * Used by dashboard and reports aggregations.
 */
UserSchema.index({ companyId: 1, isActive: 1 });
