import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * Project Schema
 * ──────────────
 * Projects belong to a company and are worked on by team members.
 */
export type ProjectDocument = Project & Document;

export type ProjectStatus = 'active' | 'on-hold' | 'completed' | 'archived';

@Schema({ timestamps: true, collection: 'projects' })
export class Project {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Company', index: true })
  companyId!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ default: '' })
  description?: string;

  @Prop({
    enum: ['active', 'on-hold', 'completed', 'archived'],
    default: 'active',
  })
  status!: ProjectStatus;

  /** Hex color code for UI display */
  @Prop({ default: '#6366f1' })
  color?: string;

  /** Estimated project budget in hours */
  @Prop({ default: 0 })
  budgetHours?: number;

  /** Optional deadline */
  @Prop({ default: null })
  deadline?: Date;
}

export const ProjectSchema = SchemaFactory.createForClass(Project);

/** Fast lookup of projects for a given company */
ProjectSchema.index({ companyId: 1, status: 1 });
