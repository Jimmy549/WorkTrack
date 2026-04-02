import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, Min, Max, IsDateString } from 'class-validator';
import { ScreenshotsService } from './screenshots.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';

/**
 * Payload sent by the desktop agent to ingest a new screenshot.
 */
class IngestScreenshotDto {
  /** Base64-encoded PNG image */
  @IsString()
  base64Image!: string;

  /** Name of the focused application at capture time */
  @IsOptional()
  @IsString()
  activeApp?: string;

  /** ISO date string of when the screenshot was taken on the client */
  @IsOptional()
  @IsDateString()
  capturedAt?: Date;

  /** Activity level (0–100%) computed from mouse+keyboard in the sampling window */
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  activityPercent?: number;
}

@ApiTags('Screenshots')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller({ path: 'screenshots', version: '1' })
export class ScreenshotsController {
  constructor(private readonly screenshotsService: ScreenshotsService) {}

  /**
   * POST /api/v1/screenshots
   * Desktop agent calls this to upload a new screenshot.
   * The image is uploaded to Cloudinary; only metadata is stored in MongoDB.
   */
  @Post()
  @ApiOperation({ summary: 'Ingest a desktop screenshot (desktop agent)' })
  ingest(@Body() dto: IngestScreenshotDto, @CurrentUser() user: JwtPayload) {
    return this.screenshotsService.ingest({ ...dto, userId: user.sub });
  }

  /**
   * GET /api/v1/screenshots?userId=&page=&limit=
   * Admins/managers can query any user; employees see their own.
   */
  @Get()
  @ApiOperation({ summary: 'List screenshots for current user' })
  findAll(
    @CurrentUser() user: JwtPayload,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('userId') userId?: string,
  ) {
    // Allow admin/manager to query by userId; employees default to their own
    const targetUserId =
      (user.role === 'admin' || user.role === 'manager') && userId
        ? userId
        : user.sub;
    return this.screenshotsService.findByUser(targetUserId, page, limit);
  }

  /**
   * DELETE /api/v1/screenshots/:id
   * Remove a screenshot and delete the Cloudinary asset. Admin only.
   */
  @Delete(':id')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Delete a screenshot and its Cloudinary asset (admin)' })
  remove(@Param('id') id: string) {
    return this.screenshotsService.remove(id);
  }
}
