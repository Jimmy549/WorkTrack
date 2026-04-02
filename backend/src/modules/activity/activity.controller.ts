import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsEnum,
  IsDateString,
  IsArray,
  ValidateNested,
  ArrayMaxSize,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ActivityService } from './activity.service';
import type { ActivityType } from './schemas/activity-log.schema';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';

// ── DTOs ─────────────────────────────────────────────────────────────────────

/** Single activity event payload (desktop agent → server) */
class ActivityEventDto {
  @IsEnum(['keyboard', 'mouse', 'idle', 'web', 'app'])
  type!: ActivityType;

  @IsDateString()
  recordedAt!: Date;

  @IsOptional() @IsNumber() @Min(0) keystrokeCount?: number;
  @IsOptional() @IsNumber() @Min(0) mouseEventCount?: number;
  @IsOptional() @IsNumber() @Min(0) idleSeconds?: number;
  @IsOptional() @IsString() url?: string;
  @IsOptional() @IsString() domain?: string;
  @IsOptional() @IsString() appName?: string;
  @IsOptional() @IsString() windowTitle?: string;
  @IsOptional() @IsNumber() @Min(0) durationSeconds?: number;
}

/** Wrapper for single ingest (includes server-side fields) */
class IngestActivityDto extends ActivityEventDto {
  @IsString() companyId!: string;
}

/** Bulk ingest wrapper: array of events, max 200 */
class BulkIngestDto {
  @IsString() companyId!: string;

  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => ActivityEventDto)
  events!: ActivityEventDto[];
}

// ── Controller ────────────────────────────────────────────────────────────────

@ApiTags('Activity')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller({ path: 'activity', version: '1' })
export class ActivityController {
  constructor(private readonly activityService: ActivityService) {}

  /**
   * POST /api/v1/activity/ingest
   * Ingest a single activity event from the desktop agent.
   */
  @Post('ingest')
  @ApiOperation({ summary: 'Ingest a single activity event (desktop agent)' })
  ingest(
    @Body() dto: IngestActivityDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.activityService.ingest({ ...dto, userId: user.sub });
  }

  /**
   * POST /api/v1/activity/bulk-ingest
   * Ingest multiple activity events in a single API call (desktop agent batching).
   * Maximum 200 events per request.
   */
  @Post('bulk-ingest')
  @ApiOperation({ summary: 'Bulk ingest activity events (desktop agent)' })
  bulkIngest(
    @Body() dto: BulkIngestDto,
    @CurrentUser() user: JwtPayload,
  ) {
    const entries = dto.events.map((e) => ({
      ...e,
      userId: user.sub,
      companyId: dto.companyId,
    }));
    return this.activityService.bulkIngest(entries);
  }

  /**
   * GET /api/v1/activity/summary?from=&to=
   * Activity summary for the current user (or target user for admin/manager).
   */
  @Get('summary')
  @ApiOperation({ summary: 'Activity summary for a user in a date range' })
  @ApiQuery({ name: 'from', required: true, description: 'ISO date string start' })
  @ApiQuery({ name: 'to', required: true, description: 'ISO date string end' })
  @ApiQuery({ name: 'userId', required: false, description: 'Target user (admin/manager)' })
  getSummary(
    @CurrentUser() user: JwtPayload,
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('userId') userId?: string,
  ) {
    const targetId =
      (user.role === 'admin' || user.role === 'manager') && userId
        ? userId
        : user.sub;
    return this.activityService.getUserSummary(
      targetId,
      new Date(from),
      new Date(to),
    );
  }

  /**
   * GET /api/v1/activity/hourly?date=
   * Hour-by-hour activity breakdown for a specific date.
   */
  @Get('hourly')
  @ApiOperation({ summary: 'Hourly activity breakdown for a date' })
  @ApiQuery({ name: 'date', required: true, description: 'ISO date string (YYYY-MM-DD)' })
  getHourly(
    @CurrentUser() user: JwtPayload,
    @Query('date') date: string,
  ) {
    return this.activityService.getHourlyBreakdown(user.sub, new Date(date));
  }

  /**
   * GET /api/v1/activity/company-apps?companyId=&from=&to=
   * Top apps used across the whole company. Admin/Manager only.
   */
  @Get('company-apps')
  @Roles(Role.Admin, Role.Manager)
  @ApiOperation({ summary: 'Company-wide app usage report (admin/manager)' })
  getCompanyApps(
    @Query('companyId') companyId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.activityService.getCompanyAppUsage(
      companyId,
      new Date(from),
      new Date(to),
    );
  }
}
