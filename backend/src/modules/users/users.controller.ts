import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
} from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';

class UpdateProfileDto {
  @IsOptional()
  @IsString()
  fullName?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;
}

class ChangeRoleDto {
  @IsEnum(['admin', 'manager', 'employee'])
  role!: 'admin' | 'manager' | 'employee';
}

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller({ path: 'users', version: '1' })
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * GET /api/v1/users?companyId=...&page=1&limit=20
   * List all users in a company. Admin/Manager only.
   */
  @Get()
  @Roles(Role.Admin, Role.Manager)
  @ApiOperation({ summary: 'List users in a company (admin/manager)' })
  @ApiQuery({ name: 'companyId', required: true })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(
    @Query('companyId') companyId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.usersService.findByCompany(companyId, page, limit);
  }

  /**
   * GET /api/v1/users/:id
   * Get a single user profile.
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  findOne(@Param('id') id: string) {
    return this.usersService.findById(id);
  }

  /**
   * PATCH /api/v1/users/:id
   * Update user profile. Users can update their own; admins can update anyone.
   */
  @Patch(':id')
  @ApiOperation({ summary: "Update user profile (own or admin)" })
  updateProfile(
    @Param('id') id: string,
    @Body() dto: UpdateProfileDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.usersService.updateProfile(id, user, dto);
  }

  /**
   * PATCH /api/v1/users/:id/role
   * Change a user's role. Admin only.
   */
  @Patch(':id/role')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Change user role (admin only)' })
  changeRole(@Param('id') id: string, @Body() dto: ChangeRoleDto) {
    return this.usersService.changeRole(id, dto.role);
  }

  /**
   * DELETE /api/v1/users/:id
   * Soft-delete (deactivate) a user. Admin only.
   */
  @Delete(':id')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Deactivate a user account (admin only)' })
  deactivate(@Param('id') id: string) {
    return this.usersService.deactivate(id);
  }
}
