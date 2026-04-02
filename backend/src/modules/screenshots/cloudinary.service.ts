import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

/**
 * CloudinaryService
 * ──────────────────
 * Wraps the Cloudinary Node.js SDK to upload and delete images.
 * Configured once at module initialisation via environment variables.
 *
 * Environment variables required (see .env.example):
 *  - CLOUDINARY_CLOUD_NAME
 *  - CLOUDINARY_API_KEY
 *  - CLOUDINARY_API_SECRET
 *
 * Usage:
 *  const { url, publicId } = await cloudinaryService.uploadBase64(base64, folder);
 */
@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);

  constructor(private readonly configService: ConfigService) {
    // Configure the SDK once when the service is instantiated
    cloudinary.config({
      cloud_name: configService.get<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: configService.get<string>('CLOUDINARY_API_KEY'),
      api_secret: configService.get<string>('CLOUDINARY_API_SECRET'),
    });
    this.logger.log('Cloudinary SDK configured.');
  }

  /**
   * Upload a base64-encoded image string to Cloudinary.
   *
   * @param base64Data - Raw base64 string (no data URI prefix needed;
   *                     the method prepends `data:image/png;base64,` if absent)
   * @param folder     - Cloudinary folder to organise uploads (e.g. 'screenshots')
   * @returns          - { url: string, publicId: string }
   */
  async uploadBase64(
    base64Data: string,
    folder = 'worktrackpro/screenshots',
  ): Promise<{ url: string; publicId: string }> {
    // Ensure data URI prefix is present
    const dataUri = base64Data.startsWith('data:')
      ? base64Data
      : `data:image/png;base64,${base64Data}`;

    let result: UploadApiResponse;
    try {
      result = await cloudinary.uploader.upload(dataUri, {
        folder,
        resource_type: 'image',
        // Auto-compress and resize screenshots to save bandwidth
        transformation: [
          { width: 1920, crop: 'limit' },
          { quality: 'auto:eco' },
          { fetch_format: 'webp' },
        ],
      });
    } catch (err: unknown) {
      this.logger.error('Cloudinary upload failed', err);
      throw new InternalServerErrorException(
        'Failed to upload screenshot to Cloudinary. Please check credentials.',
      );
    }

    this.logger.debug(
      `Uploaded screenshot → ${result.secure_url} (public_id: ${result.public_id})`,
    );

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  }

  /**
   * Delete an image from Cloudinary by its public_id.
   * Used when a user account is deleted or a screenshot is removed.
   *
   * @param publicId - Cloudinary public_id to delete
   */
  async delete(publicId: string): Promise<void> {
    try {
      await cloudinary.uploader.destroy(publicId);
      this.logger.debug(`Deleted Cloudinary asset: ${publicId}`);
    } catch (err: unknown) {
      // Non-fatal: log the error but don't crash the caller
      this.logger.error(`Failed to delete Cloudinary asset '${publicId}'`, err);
    }
  }
}
