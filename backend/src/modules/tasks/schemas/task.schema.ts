import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * Task Schema
 * ───────────
 * Tasks live inside Projects and can be assigned to a User.
 * Time entries are tracked against tasks.
 */
export type TaskDocument = Task & Document;

export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

@Schema({ timestamps: true, collection: 'tasks' })
export class Task {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Project', index: true })
  projectId!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ default: '' })
  description?: string;

  @Prop({
    enum: ['todo', 'in-progress', 'review', 'done'],
    default: 'todo',
    index: true,
  })
  status!: TaskStatus;

  @Prop({
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
  })
  priority!: TaskPriority;

  /** User assigned to complete this task */
  @Prop({ type: Types.ObjectId, ref: 'User', default: null, index: true })
  assigneeUserId?: Types.ObjectId;

  /** Estimated completion time in hours */
  @Prop({ default: 0 })
  estimatedHours?: number;

  @Prop({ default: null })
  dueDate?: Date;
}

export const TaskSchema = SchemaFactory.createForClass(Task);

/** Compound index for filtering tasks by project + status */
TaskSchema.index({ projectId: 1, status: 1 });
/** Compound index for finding all tasks assigned to a user */
TaskSchema.index({ assigneeUserId: 1, status: 1 });
