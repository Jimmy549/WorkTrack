import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { AttendanceService } from './attendance.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import type { AttendanceStatus } from './schemas/attendance-log.schema';
import { Role } from '../../common/constants/roles.enum';

// ── DTOs ─────────────────────────────────────────────────────────────────────

class ClockInDto {
  @IsString()
  companyId!: string;

  @IsOptional()
  @IsString()
  teamId?: string;

  @IsOptional()
  @IsEnum(['present', 'wfh'])
  status?: 'present' | 'wfh';

  @IsOptional()
  @IsString()
  note?: string;
}

class ClockOutDto {
  @IsOptional()
  @IsString()
  note?: string;
}

class UpdateStatusDto {
  @IsEnum(['present', 'absent', 'late', 'half-day', 'wfh', 'on-leave'])
  status!: AttendanceStatus;

  @IsOptional()
  @IsString()
  note?: string;
}

// ── Controller ────────────────────────────────────────────────────────────────

@ApiTags('Attendance')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller({ path: 'attendance', version: '1' })
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  /**
   * POST /api/v1/attendance/clock-in
   * Employee clocks in for the day.
   */
  @Post('clock-in')
  @ApiOperation({ summary: 'Clock in for the day' })
  @ApiResponse({ status: 201, description: 'Clocked in successfully.' })
  @ApiResponse({ status: 409, description: 'Already clocked in today.' })
  clockIn(
    @CurrentUser() user: JwtPayload,
    @Body() dto: ClockInDto,
    @Req() req: Record<string, unknown>,
  ) {
    return this.attendanceService.clockIn({
      userId: user.sub,
      companyId: dto.companyId,
      teamId: dto.teamId,
      status: dto.status,
      note: dto.note,
      ipAddress: (req.ip as string) ?? undefined,
    });
  }

  /**
   * POST /api/v1/attendance/clock-out/:sessionId
   * Employee clocks out of an open attendance session.
   */
  @Post('clock-out/:sessionId')
  @ApiOperation({ summary: 'Clock out of an open attendance session' })
  @ApiResponse({ status: 200, description: 'Clocked out successfully.' })
  @ApiResponse({ status: 404, description: 'Session not found.' })
  clockOut(
    @CurrentUser() user: JwtPayload,
    @Param('sessionId') sessionId: string,
    @Body() dto: ClockOutDto,
  ) {
    return this.attendanceService.clockOut(sessionId, user.sub, dto.note);
  }

  /**
   * GET /api/v1/attendance/my/open
   * Returns the currently open session for the user (or null).
   */
  @Get('my/open')
  @ApiOperation({ summary: "Get the current user's open session (if any)" })
  getOpenSession(@CurrentUser() user: JwtPayload) {
    return this.attendanceService.getOpenSession(user.sub);
  }

  /**
   * GET /api/v1/attendance/my
   * Returns paginated attendance history for the authenticated user.
   */
  @Get('my')
  @ApiOperation({ summary: 'Get my attendance history (paginated)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getMyHistory(
    @CurrentUser() user: JwtPayload,
    @Query('page') page = 1,
    @Query('limit') limit = 30,
  ) {
    return this.attendanceService.findByUser(user.sub, +page, +limit);
  }

  /**
   * GET /api/v1/attendance/team/:teamId
   * Get team attendance for a date range (Manager / Admin only).
   */
  @Get('team/:teamId')
  @UseGuards(RolesGuard)
  @Roles(Role.Admin, Role.Manager)
  @ApiOperation({ summary: 'Get team attendance records (manager/admin)' })
  @ApiQuery({ name: 'from', required: true, description: 'YYYY-MM-DD' })
  @ApiQuery({ name: 'to', required: true, description: 'YYYY-MM-DD' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getTeamAttendance(
    @Param('teamId') teamId: string,
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('page') page = 1,
    @Query('limit') limit = 50,
  ) {
    return this.attendanceService.findByTeam(teamId, from, to, +page, +limit);
  }

  /**
   * GET /api/v1/attendance/company/:companyId/summary
   * Daily attendance summary counts for a company (Admin only).
   */
  @Get('company/:companyId/summary')
  @UseGuards(RolesGuard)
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Company-wide daily attendance summary (admin)' })
  @ApiQuery({ name: 'from', required: true, description: 'YYYY-MM-DD' })
  @ApiQuery({ name: 'to', required: true, description: 'YYYY-MM-DD' })
  getCompanySummary(
    @Param('companyId') companyId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.attendanceService.getCompanySummary(companyId, from, to);
  }

  /**
   * GET /api/v1/attendance/company/:companyId/users
   * Per-user attendance report for a company (Admin / Manager).
   */
  @Get('company/:companyId/users')
  @UseGuards(RolesGuard)
  @Roles(Role.Admin, Role.Manager)
  @ApiOperation({ summary: 'Per-user attendance summary for a company (admin/manager)' })
  @ApiQuery({ name: 'from', required: true, description: 'YYYY-MM-DD' })
  @ApiQuery({ name: 'to', required: true, description: 'YYYY-MM-DD' })
  getUserAttendanceSummary(
    @Param('companyId') companyId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.attendanceService.getUserAttendanceSummary(companyId, from, to);
  }

  /**
   * PATCH /api/v1/attendance/:sessionId/status
   * Admin/manager can manually override attendance status.
   */
  @Patch(':sessionId/status')
  @UseGuards(RolesGuard)
  @Roles(Role.Admin, Role.Manager)
  @ApiOperation({ summary: 'Update attendance session status (admin/manager)' })
  updateStatus(
    @Param('sessionId') sessionId: string,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.attendanceService.updateStatus(sessionId, dto.status, dto.note);
  }
}
