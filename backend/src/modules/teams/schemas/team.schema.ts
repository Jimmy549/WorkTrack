import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * Team Schema
 * ───────────
 * A group of users within a company.
 * Users can belong to multiple teams.
 */
export type TeamDocument = Team & Document;

@Schema({ timestamps: true, collection: 'teams' })
export class Team {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Company', index: true })
  companyId!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ default: '' })
  description?: string;

  /** Array of User _ids who are members of this team */
  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  memberIds!: Types.ObjectId[];
}

export const TeamSchema = SchemaFactory.createForClass(Team);

/** Fast lookup of teams for a given company */
TeamSchema.index({ companyId: 1 });
