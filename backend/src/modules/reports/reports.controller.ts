import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller({ path: 'reports', version: '1' })
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  /**
   * GET /api/v1/reports/user-time?from=&to=&userId=
   * Total hours per day for a specific user.
   */
  @Get('user-time')
  @ApiOperation({ summary: 'User time report: hours per day' })
  @ApiQuery({ name: 'from', required: true })
  @ApiQuery({ name: 'to', required: true })
  @ApiQuery({ name: 'userId', required: false, description: 'Target user (admin/manager only)' })
  getUserTime(
    @CurrentUser() user: JwtPayload,
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('userId') userId?: string,
  ) {
    const targetId =
      (user.role === 'admin' || user.role === 'manager') && userId
        ? userId
        : user.sub;
    return this.reportsService.getUserTimeReport(targetId, new Date(from), new Date(to));
  }

  /**
   * GET /api/v1/reports/project-time?companyId=&from=&to=
   * Total time tracked per project for a company.
   */
  @Get('project-time')
  @Roles(Role.Admin, Role.Manager)
  @ApiOperation({ summary: 'Project time report: time per project (admin/manager)' })
  @ApiQuery({ name: 'companyId', required: true })
  @ApiQuery({ name: 'from', required: true })
  @ApiQuery({ name: 'to', required: true })
  getProjectTime(
    @Query('companyId') companyId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.reportsService.getProjectTimeReport(companyId, new Date(from), new Date(to));
  }

  /**
   * GET /api/v1/reports/productivity?companyId=&from=&to=
   * Active vs idle time per user in a company.
   */
  @Get('productivity')
  @Roles(Role.Admin, Role.Manager)
  @ApiOperation({ summary: 'Productivity report: active vs idle per user (admin/manager)' })
  @ApiQuery({ name: 'companyId', required: true })
  @ApiQuery({ name: 'from', required: true })
  @ApiQuery({ name: 'to', required: true })
  getProductivity(
    @Query('companyId') companyId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.reportsService.getProductivityReport(companyId, new Date(from), new Date(to));
  }

  /**
   * GET /api/v1/reports/leaderboard?companyId=&from=&to=
   * Users ranked by total tracked hours.
   */
  @Get('leaderboard')
  @Roles(Role.Admin, Role.Manager)
  @ApiOperation({ summary: 'Team leaderboard: users ranked by hours (admin/manager)' })
  @ApiQuery({ name: 'companyId', required: true })
  @ApiQuery({ name: 'from', required: true })
  @ApiQuery({ name: 'to', required: true })
  getLeaderboard(
    @Query('companyId') companyId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.reportsService.getTeamLeaderboard(companyId, new Date(from), new Date(to));
  }

  /**
   * GET /api/v1/reports/daily-breakdown?companyId=&from=&to=
   * Company-wide hours per day.
   */
  @Get('daily-breakdown')
  @Roles(Role.Admin, Role.Manager)
  @ApiOperation({ summary: 'Company daily breakdown: total hours per day (admin/manager)' })
  @ApiQuery({ name: 'companyId', required: true })
  @ApiQuery({ name: 'from', required: true })
  @ApiQuery({ name: 'to', required: true })
  getDailyBreakdown(
    @Query('companyId') companyId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.reportsService.getCompanyDailyBreakdown(companyId, new Date(from), new Date(to));
  }

  /**
   * GET /api/v1/reports/task-time?projectId=&from=&to=
   * Time logged per task within a project.
   */
  @Get('task-time')
  @ApiOperation({ summary: 'Task time report: time logged per task in a project' })
  @ApiQuery({ name: 'projectId', required: true })
  @ApiQuery({ name: 'from', required: true })
  @ApiQuery({ name: 'to', required: true })
  getTaskTime(
    @Query('projectId') projectId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.reportsService.getTaskTimeReport(projectId, new Date(from), new Date(to));
  }
}
