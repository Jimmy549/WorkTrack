import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CompaniesService } from './companies.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';

class CreateCompanyDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;
}

@ApiTags('Companies')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller({ path: 'companies', version: '1' })
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  /**
   * POST /api/v1/companies
   * Create a new company. The authenticated user becomes the admin owner.
   */
  @Post()
  @ApiOperation({ summary: 'Create a new company workspace' })
  create(
    @Body() dto: CreateCompanyDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.companiesService.create(dto.name, user.sub, dto.logoUrl);
  }

  /**
   * GET /api/v1/companies
   * List all companies. Admin only.
   */
  @Get()
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'List all companies (admin only)' })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.companiesService.findAll(page, limit);
  }

  /**
   * GET /api/v1/companies/:id
   * Get a company by ID.
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get company details by ID' })
  findOne(@Param('id') id: string) {
    return this.companiesService.findById(id);
  }
}
