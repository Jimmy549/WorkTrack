import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * Company Schema
 * ──────────────
 * Represents a workspace / organization.
 * All other entities (teams, projects, etc.) are scoped to a company.
 */
export type CompanyDocument = Company & Document;

@Schema({ timestamps: true, collection: 'companies' })
export class Company {
  @Prop({ required: true, trim: true })
  name!: string;

  /** MongoDB _id of the User who created (owns) this company */
  @Prop({ required: true, type: Types.ObjectId, ref: 'User', index: true })
  ownerUserId!: Types.ObjectId;

  /** Optional company logo stored in Cloudinary */
  @Prop({ default: null })
  logoUrl?: string;

  /** Subscription plan (extensible for billing) */
  @Prop({
    enum: ['free', 'pro', 'enterprise'],
    default: 'free',
  })
  plan!: string;
}

export const CompanySchema = SchemaFactory.createForClass(Company);
