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
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsDateString,
} from 'class-validator';
import { TimeEntriesService } from './time-entries.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';

class StartTimerDto {
  @IsString() taskId!: string;
  @IsString() projectId!: string;
  @IsOptional() @IsString() note?: string;
}

class ManualEntryDto {
  @IsString() taskId!: string;
  @IsString() projectId!: string;
  @IsDateString() startedAt!: Date;
  @IsDateString() stoppedAt!: Date;
  @IsOptional() @IsString() note?: string;
}

@ApiTags('Time Entries')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller({ path: 'time-entries', version: '1' })
export class TimeEntriesController {
  constructor(private readonly timeEntriesService: TimeEntriesService) {}

  /**
   * POST /api/v1/time-entries/start
   * Start a new timer (clock-in) for the current user.
   */
  @Post('start')
  @ApiOperation({ summary: 'Start timer for a task (clock-in)' })
  start(@Body() dto: StartTimerDto, @CurrentUser() user: JwtPayload) {
    return this.timeEntriesService.start(
      user.sub,
      dto.taskId,
      dto.projectId,
      dto.note,
    );
  }

  /**
   * POST /api/v1/time-entries/:id/stop
   * Stop the running timer for the given entry id.
   */
  @Post(':id/stop')
  @ApiOperation({ summary: 'Stop running timer (clock-out)' })
  stop(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.timeEntriesService.stop(id, user.sub);
  }

  /**
   * POST /api/v1/time-entries/manual
   * Add a manual (retroactive) time entry.
   */
  @Post('manual')
  @ApiOperation({ summary: 'Add a manual time entry' })
  addManual(@Body() dto: ManualEntryDto, @CurrentUser() user: JwtPayload) {
    return this.timeEntriesService.addManual({ ...dto, userId: user.sub });
  }

  /**
   * GET /api/v1/time-entries/running
   * Get the currently running timer for the current user.
   */
  @Get('running')
  @ApiOperation({ summary: 'Get running timer for current user' })
  getRunning(@CurrentUser() user: JwtPayload) {
    return this.timeEntriesService.getRunning(user.sub);
  }

  /**
   * GET /api/v1/time-entries?userId=&page=&limit=&from=&to=
   * List time entries for a user in an optional date range.
   */
  @Get()
  @ApiOperation({ summary: 'List time entries for the current user (paginated)' })
  @ApiQuery({ name: 'from', required: false, description: 'ISO date string' })
  @ApiQuery({ name: 'to', required: false, description: 'ISO date string' })
  findAll(
    @CurrentUser() user: JwtPayload,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.timeEntriesService.findByUser(
      user.sub,
      page,
      limit,
      from ? new Date(from) : undefined,
      to ? new Date(to) : undefined,
    );
  }

  /**
   * DELETE /api/v1/time-entries/:id
   * Delete a time entry (own entries, or any for admin).
   */
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a time entry' })
  remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.timeEntriesService.remove(
      id,
      user.sub,
      user.role === 'admin',
    );
  }
}
