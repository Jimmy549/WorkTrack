import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';

/**
 * QueueService
 * ────────────
 * Facade service that provides typed methods to enqueue jobs
 * into the Bull 'screenshots' queue.
 *
 * Other modules should inject QueueService rather than
 * directly injecting the queue to keep queue names centralised.
 */
@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);

  constructor(
    @InjectQueue('screenshots') private readonly screenshotsQueue: Queue,
  ) {}

  /**
   * Enqueue a single screenshot capture job.
   * The ScreenshotProcessor will pick it up and upload to Cloudinary.
   *
   * @param userId      - MongoDB user _id
   * @param base64Image - Base64-encoded PNG image data
   * @param activeApp   - Name of the active application at capture time
   * @param capturedAt  - ISO timestamp from the client
   * @param activityPercent - Activity level 0-100
   */
  async enqueueScreenshotCapture(payload: {
    userId: string;
    base64Image: string;
    activeApp?: string;
    capturedAt?: string;
    activityPercent?: number;
  }) {
    const job = await this.screenshotsQueue.add('capture', payload, {
      attempts: 3,                    // Retry up to 3 times on failure
      backoff: { type: 'exponential', delay: 2000 }, // 2s, 4s, 8s
      removeOnComplete: 100,          // Keep last 100 completed jobs for audit
      removeOnFail: 50,               // Keep last 50 failed jobs for debugging
    });

    this.logger.debug(`Screenshot capture job enqueued: #${job.id} user=${payload.userId}`);
    return job;
  }

  /**
   * Enqueue a bulk screenshot job for multiple screenshots from one session.
   *
   * @param userId      - MongoDB user _id
   * @param screenshots - Array of screenshot payloads
   */
  async enqueueBulkCapture(
    userId: string,
    screenshots: Array<{
      base64Image: string;
      activeApp?: string;
      capturedAt?: string;
      activityPercent?: number;
    }>,
  ) {
    const job = await this.screenshotsQueue.add(
      'bulk-capture',
      { userId, screenshots },
      {
        attempts: 2,
        backoff: { type: 'fixed', delay: 5000 },
        removeOnComplete: 50,
        removeOnFail: 20,
      },
    );

    this.logger.debug(
      `Bulk capture job enqueued: #${job.id} user=${userId} count=${screenshots.length}`,
    );
    return job;
  }
}
