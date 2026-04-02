import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { ScreenshotsController } from './screenshots.controller';
import { ScreenshotsService } from './screenshots.service';
import { CloudinaryService } from './cloudinary.service';
import { Screenshot, ScreenshotSchema } from './schemas/screenshot.schema';

/**
 * ScreenshotsModule
 * ──────────────────
 * Provides:
 *  - ScreenshotsService  : ingest / list / delete
 *  - CloudinaryService   : image upload / delete via Cloudinary SDK
 *
 * CloudinaryService reads credentials from ConfigService (env vars),
 * so ConfigModule must be available (it is global via AppModule).
 */
@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([
      { name: Screenshot.name, schema: ScreenshotSchema },
    ]),
  ],
  controllers: [ScreenshotsController],
  providers: [ScreenshotsService, CloudinaryService],
  exports: [ScreenshotsService, CloudinaryService],
})
export class ScreenshotsModule {}
