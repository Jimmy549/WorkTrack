import {
  Controller,
  Get,
  Post,
  Patch,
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
  IsEnum,
  IsNumber,
  IsDateString,
} from 'class-validator';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import type { TaskStatus, TaskPriority } from './schemas/task.schema';

class CreateTaskDto {
  @IsString() projectId!: string;
  @IsString() title!: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsEnum(['low', 'medium', 'high', 'urgent']) priority?: TaskPriority;
  @IsOptional() @IsString() assigneeUserId?: string;
  @IsOptional() @IsNumber() estimatedHours?: number;
  @IsOptional() @IsDateString() dueDate?: Date;
}

class UpdateTaskDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsEnum(['todo', 'in-progress', 'review', 'done']) status?: TaskStatus;
  @IsOptional() @IsEnum(['low', 'medium', 'high', 'urgent']) priority?: TaskPriority;
  @IsOptional() @IsString() assigneeUserId?: string;
  @IsOptional() @IsNumber() estimatedHours?: number;
  @IsOptional() @IsDateString() dueDate?: Date;
}

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller({ path: 'tasks', version: '1' })
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @Roles(Role.Admin, Role.Manager)
  @ApiOperation({ summary: 'Create a task inside a project (admin/manager)' })
  create(@Body() dto: CreateTaskDto) {
    return this.tasksService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List tasks for a project' })
  @ApiQuery({ name: 'projectId', required: true })
  @ApiQuery({ name: 'status', required: false })
  findByProject(
    @Query('projectId') projectId: string,
    @Query('status') status: TaskStatus | undefined,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.tasksService.findByProject(projectId, page, limit, status);
  }

  @Get('mine')
  @ApiOperation({ summary: 'Get all tasks assigned to the current user' })
  myTasks(
    @CurrentUser() user: JwtPayload,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.tasksService.findByAssignee(user.sub, page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get task by ID' })
  findOne(@Param('id') id: string) {
    return this.tasksService.findById(id);
  }

  @Patch(':id')
  @Roles(Role.Admin, Role.Manager)
  @ApiOperation({ summary: 'Update task (admin/manager)' })
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
    return this.tasksService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.Admin, Role.Manager)
  @ApiOperation({ summary: 'Delete task (admin/manager)' })
  remove(@Param('id') id: string) {
    return this.tasksService.remove(id);
  }
}
