import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * TimeEntry Schema
 * ────────────────
 * Records a single work session (clock-in → clock-out) for a user on a task.
 *
 * Indexes:
 *  - userId + startedAt  : for user-specific time range queries
 *  - taskId              : for task-specific time summaries
 *  - projectId           : for project report aggregation
 */
export type TimeEntryDocument = TimeEntry & Document;

@Schema({ timestamps: true, collection: 'time_entries' })
export class TimeEntry {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User', index: true })
  userId!: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Task' })
  taskId!: Types.ObjectId;

  /** De-normalised for fast aggregation without a join on Task */
  @Prop({ required: true, type: Types.ObjectId, ref: 'Project', index: true })
  projectId!: Types.ObjectId;

  /** Timestamp when the timer was started (clock-in) */
  @Prop({ required: true, default: Date.now, index: true })
  startedAt!: Date;

  /** Timestamp when the timer was stopped (clock-out); null = still running */
  @Prop({ default: null })
  stoppedAt?: Date;

  /**
   * Total active session length in seconds.
   * Computed when the timer is stopped: stoppedAt - startedAt.
   */
  @Prop({ default: 0 })
  durationSeconds!: number;

  /** Optional memo / work description entered by the user */
  @Prop({ default: '' })
  note?: string;

  /** Whether this entry was entered manually (not via start/stop) */
  @Prop({ default: false })
  isManual!: boolean;
}

export const TimeEntrySchema = SchemaFactory.createForClass(TimeEntry);

// ── Indexes ────────────────────────────────────────────────────────────────

/** Efficient range query: "all entries for user X between date A and B" */
TimeEntrySchema.index({ userId: 1, startedAt: -1 });

/** Project-level aggregation: sum durationSeconds per project */
TimeEntrySchema.index({ projectId: 1, startedAt: -1 });

/** Find currently running timer for a user (stoppedAt: null) */
TimeEntrySchema.index({ userId: 1, stoppedAt: 1 });
