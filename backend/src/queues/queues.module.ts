import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { QueueService } from './queue/queue.service';
import { ScreenshotProcessor } from './processors/screenshot.processor';
import { ScreenshotsModule } from '../modules/screenshots/screenshots.module';

/**
 * QueuesModule
 * ─────────────
 * Registers all Bull queues and their corresponding processors.
 *
 * Queues:
 *  - screenshots : handles periodic screenshot capture and Cloudinary upload
 *
 * ScreenshotsModule is imported to provide the ScreenshotsService
 * that the ScreenshotProcessor delegates to.
 */
@Module({
  imports: [
    BullModule.registerQueue({
      name: 'screenshots',
      // Default job options (overridable per-job in QueueService)
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: 100,
        removeOnFail: 50,
      },
    }),
    ScreenshotsModule, // provides ScreenshotsService to ScreenshotProcessor
  ],
  providers: [QueueService, ScreenshotProcessor],
  exports: [QueueService],
})
export class QueuesModule {}
