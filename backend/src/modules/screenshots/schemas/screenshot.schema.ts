import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * Screenshot Schema
 * ─────────────────
 * Stores metadata about periodic desktop screenshots captured by the
 * WorkTrackPro desktop agent.
 *
 * The actual image file is uploaded to Cloudinary; only the secure URL
 * and Cloudinary public_id are persisted here.
 */
export type ScreenshotDocument = Screenshot & Document;

@Schema({ timestamps: true, collection: 'screenshots' })
export class Screenshot {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User', index: true })
  userId!: Types.ObjectId;

  /** Cloudinary secure HTTPS URL (e.g. https://res.cloudinary.com/…) */
  @Prop({ required: true })
  imageUrl!: string;

  /** Cloudinary public_id – needed to delete / transform the image later */
  @Prop({ required: true })
  publicId!: string;

  /** Active window / application name at capture time */
  @Prop({ default: '' })
  activeApp?: string;

  /** Time the screenshot was actually taken on the client */
  @Prop({ required: true, default: Date.now, index: true })
  capturedAt!: Date;

  /** Optional activity percentage computed from mouse/keyboard data */
  @Prop({ min: 0, max: 100, default: null })
  activityPercent?: number;
}

export const ScreenshotSchema = SchemaFactory.createForClass(Screenshot);

/** Efficient query: "all screenshots for user X in descending capture order" */
ScreenshotSchema.index({ userId: 1, capturedAt: -1 });
