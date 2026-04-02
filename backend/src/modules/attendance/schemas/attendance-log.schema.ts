import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * AttendanceLog Schema
 * ─────────────────────
 * Tracks daily attendance for employees.
 *
 * Each document represents one work session (clock-in / clock-out pair)
 * for a single employee on a single day.
 *
 * Indexes:
 *  - userId + date  : compound (enforces one record per user per day for check-in uniqueness)
 *  - companyId + date : for company-wide attendance reports
 *  - teamId + date    : for team-level attendance reports
 */
export type AttendanceLogDocument = AttendanceLog & Document;

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'half-day' | 'wfh' | 'on-leave';

@Schema({ timestamps: true, collection: 'attendancelogs' })
export class AttendanceLog {
  /** The employee who clocked in */
  @Prop({ required: true, type: Types.ObjectId, ref: 'User', index: true })
  userId!: Types.ObjectId;

  /** De-normalised for company-scoped queries */
  @Prop({ required: true, type: Types.ObjectId, ref: 'Company', index: true })
  companyId!: Types.ObjectId;

  /** Optional: which team this user belongs to (for team-level reports) */
  @Prop({ type: Types.ObjectId, ref: 'Team', default: null })
  teamId?: Types.ObjectId;

  /**
   * Calendar date for this record (stored as YYYY-MM-DD string for easy grouping).
   * Combined with userId this is effectively the primary key.
   */
  @Prop({ required: true, index: true })
  date!: string; // 'YYYY-MM-DD'

  /** Timestamp when the employee clocked in */
  @Prop({ required: true })
  clockInAt!: Date;

  /** Timestamp when the employee clocked out (null while still clocked in) */
  @Prop({ default: null })
  clockOutAt?: Date;

  /**
   * Total session duration in seconds.
   * Computed and stored when the employee clocks out.
   */
  @Prop({ default: 0 })
  durationSeconds!: number;

  /**
   * Attendance status:
   *  - present : clocked in on time (within grace period)
   *  - late    : clocked in after grace period (configurable, default 15 min)
   *  - half-day: worked less than half of standard hours (configurable)
   *  - wfh     : working from home (manually set)
   *  - on-leave: on approved leave (manually set)
   *  - absent  : did not clock in (populated by a scheduled job at EOD)
   */
  @Prop({
    enum: ['present', 'absent', 'late', 'half-day', 'wfh', 'on-leave'],
    default: 'present',
  })
  status!: AttendanceStatus;

  /** Optional note from employee or manager */
  @Prop({ default: '' })
  note!: string;

  /** IP address at clock-in time (for remote access auditing) */
  @Prop({ default: null })
  ipAddress?: string;
}

export const AttendanceLogSchema = SchemaFactory.createForClass(AttendanceLog);

// ── Indexes ──────────────────────────────────────────────────────────────────

/**
 * Compound index: prevent duplicate check-ins for the same user on the same day.
 * A user can clock in multiple times in a day (breaks), but this helps query efficiency.
 */
AttendanceLogSchema.index({ userId: 1, date: 1 });

/** Company-wide daily reports */
AttendanceLogSchema.index({ companyId: 1, date: 1 });

/** Team-level daily reports */
AttendanceLogSchema.index({ teamId: 1, date: 1 });
