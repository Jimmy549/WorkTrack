import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Screenshot, ScreenshotDocument } from './schemas/screenshot.schema';
import { CloudinaryService } from './cloudinary.service';

/**
 * ScreenshotsService
 * ──────────────────
 * Handles screenshot ingestion from the desktop agent.
 *
 * Flow:
 *  1. Desktop agent sends a base64 screenshot payload via REST API
 *  2. ScreenshotsService uploads the image to Cloudinary
 *  3. Stores the Cloudinary URL + public_id in MongoDB
 *  4. Returns the saved Screenshot document
 */
@Injectable()
export class ScreenshotsService {
  private readonly logger = new Logger(ScreenshotsService.name);

  constructor(
    @InjectModel(Screenshot.name)
    private readonly screenshotModel: Model<ScreenshotDocument>,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  /**
   * Ingest a new screenshot from the desktop agent.
   * Uploads the image to Cloudinary and saves metadata to MongoDB.
   *
   * @param userId      - Authenticated user's MongoDB _id
   * @param base64Image - Raw base64 image string (PNG recommended)
   * @param activeApp   - Name of the focused application at capture time
   * @param capturedAt  - ISO timestamp from the client (defaults to now)
   * @param activityPercent - Activity percentage 0-100 (optional)
   */
  async ingest(dto: {
    userId: string;
    base64Image: string;
    activeApp?: string;
    capturedAt?: Date;
    activityPercent?: number;
  }): Promise<ScreenshotDocument> {
    this.logger.debug(`Uploading screenshot for user ${dto.userId}…`);

    // Step 1: Upload to Cloudinary
    const { url, publicId } = await this.cloudinaryService.uploadBase64(
      dto.base64Image,
      `worktrackpro/screenshots/${dto.userId}`,
    );

    // Step 2: Persist metadata in MongoDB
    const screenshot = await this.screenshotModel.create({
      userId: new Types.ObjectId(dto.userId),
      imageUrl: url,
      publicId,
      activeApp: dto.activeApp ?? '',
      capturedAt: dto.capturedAt ? new Date(dto.capturedAt) : new Date(),
      activityPercent: dto.activityPercent ?? undefined,
    });

    this.logger.log(
      `Screenshot saved: user=${dto.userId} id=${screenshot._id} app="${dto.activeApp}"`,
    );
    return screenshot;
  }

  /**
   * Get paginated screenshots for a user.
   * Sorted by capturedAt descending (newest first).
   */
  async findByUser(userId: string, page = 1, limit = 20) {
    const safeLimit = Math.min(limit, 100);
    const skip = (page - 1) * safeLimit;

    const filter = { userId: new Types.ObjectId(userId) };
    const [data, total] = await Promise.all([
      this.screenshotModel
        .find(filter)
        .sort({ capturedAt: -1 })
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      this.screenshotModel.countDocuments(filter),
    ]);

    return {
      data,
      meta: { total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) },
    };
  }

  /**
   * Delete a screenshot by ID.
   * Also removes the asset from Cloudinary.
   */
  async remove(id: string) {
    const screenshot = await this.screenshotModel.findById(id);
    if (!screenshot) throw new NotFoundException(`Screenshot '${id}' not found.`);

    // Remove from Cloudinary first (non-blocking on failure)
    await this.cloudinaryService.delete(screenshot.publicId);

    await screenshot.deleteOne();
    this.logger.log(`Screenshot deleted: ${id}`);
    return { message: 'Screenshot deleted successfully.' };
  }
}
