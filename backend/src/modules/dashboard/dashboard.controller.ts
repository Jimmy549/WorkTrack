import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller({ path: 'dashboard', version: '1' })
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /**
   * GET /api/v1/dashboard/company?companyId=
   * Company-wide overview: active users, running timers, today's total time.
   * Admin and Manager only.
   */
  @Get('company')
  @Roles(Role.Admin, Role.Manager)
  @ApiOperation({ summary: 'Company dashboard overview (admin/manager)' })
  @ApiQuery({ name: 'companyId', required: true })
  companyOverview(@Query('companyId') companyId: string) {
    return this.dashboardService.getCompanyOverview(companyId);
  }

  /**
   * GET /api/v1/dashboard/me
   * Personal dashboard: today's tracked time and current running timer.
   */
  @Get('me')
  @ApiOperation({ summary: 'Personal dashboard overview (any authenticated user)' })
  myOverview(@CurrentUser() user: JwtPayload) {
    return this.dashboardService.getMyOverview(user.sub);
  }
}
