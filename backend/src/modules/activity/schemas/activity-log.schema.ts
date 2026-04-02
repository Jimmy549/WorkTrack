import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * ActivityLog Schema
 * ──────────────────
 * Fine-grained activity events ingested from the WorkTrackPro desktop agent.
 * Each document represents a SINGLE 1-minute (or configurable) sampling window.
 *
 * Types of activity tracked:
 *  - keyboard : keystrokes per minute
 *  - mouse    : mouse movements / clicks per minute
 *  - idle     : seconds with zero keyboard+mouse in the window
 *  - web      : URL / domain visited
 *  - app      : application focused (process name)
 *
 * These raw events feed the report aggregation pipeline that calculates
 * productive/idle time and per-app breakdowns.
 *
 * Indexes:
 *  - userId + recordedAt : primary query axis for user dashboards
 *  - companyId           : for company-wide admin reports
 */
export type ActivityLogDocument = ActivityLog & Document;

export type ActivityType = 'keyboard' | 'mouse' | 'idle' | 'web' | 'app';

@Schema({ timestamps: true, collection: 'activity_logs' })
export class ActivityLog {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User', index: true })
  userId!: Types.ObjectId;

  /** De-normalised for fast company-wide aggregation */
  @Prop({ required: true, type: Types.ObjectId, ref: 'Company', index: true })
  companyId!: Types.ObjectId;

  /**
   * Type of activity event.
   * This field determines which additional numeric fields are relevant.
   */
  @Prop({
    required: true,
    enum: ['keyboard', 'mouse', 'idle', 'web', 'app'],
    index: true,
  })
  type!: ActivityType;

  /** Start of the activity sampling window (1-minute buckets) */
  @Prop({ required: true, index: true })
  recordedAt!: Date;

  // ── Type-specific fields ─────────────────────────────────────────────────

  /** keyboard: number of keystrokes in the window */
  @Prop({ default: 0 })
  keystrokeCount?: number;

  /** mouse: number of mouse events (moves + clicks) in the window */
  @Prop({ default: 0 })
  mouseEventCount?: number;

  /** idle: number of idle seconds in the window */
  @Prop({ default: 0 })
  idleSeconds?: number;

  /** web: URL visited */
  @Prop({ default: null })
  url?: string;

  /** web: domain extracted from URL (e.g. 'github.com') */
  @Prop({ default: null, index: true })
  domain?: string;

  /** app: process / application name (e.g. 'code.exe', 'chrome.exe') */
  @Prop({ default: null, index: true })
  appName?: string;

  /** app/web: window title at capture time */
  @Prop({ default: null })
  windowTitle?: string;

  /** Duration the event was active (seconds) in the sampling window */
  @Prop({ default: 60 })
  durationSeconds?: number;
}

export const ActivityLogSchema = SchemaFactory.createForClass(ActivityLog);

// ── Compound Indexes ───────────────────────────────────────────────────────

/** Primary axis: filter events for a user in a date range */
ActivityLogSchema.index({ userId: 1, recordedAt: -1 });

/** Admin view: all events in a company for a date range */
ActivityLogSchema.index({ companyId: 1, recordedAt: -1 });

/** App-usage report: aggregate by app name for a user */
ActivityLogSchema.index({ userId: 1, appName: 1, recordedAt: -1 });

/** Web-usage report: aggregate by domain for a company */
ActivityLogSchema.index({ companyId: 1, domain: 1, recordedAt: -1 });

/**
 * TTL index (optional): auto-delete raw activity logs older than 90 days.
 * Uncomment for SaaS deployments with storage budgets.
 * ActivityLogSchema.index({ recordedAt: 1 }, { expireAfterSeconds: 7776000 });
 */
