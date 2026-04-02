import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import type { Job } from 'bull';
import { ScreenshotsService } from '../../modules/screenshots/screenshots.service';

/**
 * ScreenshotProcessor
 * ────────────────────
 * Bull queue processor for the 'screenshots' queue.
 * Handles the 'capture' job that is enqueued by the desktop agent
 * or the QueueService.
 *
 * Job payload shape:
 * {
 *   userId       : string  – MongoDB user _id
 *   base64Image  : string  – Raw base64-encoded PNG
 *   activeApp?   : string  – Active window/app name
 *   capturedAt?  : string  – ISO date string
 *   activityPercent?: number
 * }
 *
 * The processor delegates the upload + persistence to ScreenshotsService
 * so all business logic stays in the service layer.
 *
 * Retries: Bull automatically retries failed jobs (default: 3 attempts).
 * Configure per-queue retry policy in QueuesModule if needed.
 */
@Processor('screenshots')
export class ScreenshotProcessor {
  private readonly logger = new Logger(ScreenshotProcessor.name);

  constructor(private readonly screenshotsService: ScreenshotsService) {}

  /**
   * Process a 'capture' job from the screenshots queue.
   * Called automatically by BullMQ when a job is dequeued.
   *
   * @param job - Bull Job object containing the data payload
   */
  @Process('capture')
  async handleCapture(
    job: Job<{
      userId: string;
      base64Image: string;
      activeApp?: string;
      capturedAt?: string;
      activityPercent?: number;
    }>,
  ) {
    const { userId, base64Image, activeApp, capturedAt, activityPercent } =
      job.data;

    this.logger.debug(
      `Processing screenshot job #${job.id} for user ${userId}`,
    );

    try {
      const screenshot = await this.screenshotsService.ingest({
        userId,
        base64Image,
        activeApp,
        capturedAt: capturedAt ? new Date(capturedAt) : undefined,
        activityPercent,
      });

      this.logger.log(
        `Screenshot job #${job.id} completed → id=${screenshot._id}`,
      );

      // Return value is stored in the completed job for debugging
      return { screenshotId: screenshot._id?.toString() };
    } catch (err: unknown) {
      this.logger.error(
        `Screenshot job #${job.id} failed for user ${userId}`,
        err,
      );
      // Re-throw so Bull can mark the job as failed and retry
      throw err;
    }
  }

  /**
   * Optionally handle a 'bulk-capture' job that accepts an array of screenshots
   * and processes them sequentially to avoid overloading Cloudinary.
   */
  @Process('bulk-capture')
  async handleBulkCapture(
    job: Job<{
      userId: string;
      screenshots: Array<{
        base64Image: string;
        activeApp?: string;
        capturedAt?: string;
        activityPercent?: number;
      }>;
    }>,
  ) {
    const { userId, screenshots } = job.data;
    this.logger.debug(
      `Processing bulk screenshot job #${job.id} (${screenshots.length} items) for user ${userId}`,
    );

    const results: string[] = [];
    for (const item of screenshots) {
      const ss = await this.screenshotsService.ingest({
        userId,
        base64Image: item.base64Image,
        activeApp: item.activeApp,
        capturedAt: item.capturedAt ? new Date(item.capturedAt) : undefined,
        activityPercent: item.activityPercent,
      });
      results.push((ss._id as { toString(): string }).toString());
    }

    this.logger.log(
      `Bulk screenshot job #${job.id} completed: ${results.length} screenshots saved`,
    );
    return { screenshotIds: results };
  }
}
