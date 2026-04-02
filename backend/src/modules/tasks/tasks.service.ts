import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument, TaskStatus, TaskPriority } from './schemas/task.schema';

/**
 * TasksService
 * ────────────
 * CRUD + pagination for Task documents.
 */
@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
  ) {}

  async create(dto: {
    projectId: string;
    title: string;
    description?: string;
    priority?: TaskPriority;
    assigneeUserId?: string;
    estimatedHours?: number;
    dueDate?: Date;
  }) {
    const task = await this.taskModel.create({
      ...dto,
      projectId: new Types.ObjectId(dto.projectId),
      assigneeUserId: dto.assigneeUserId
        ? new Types.ObjectId(dto.assigneeUserId)
        : undefined,
    });
    this.logger.log(`Task '${dto.title}' created (${task._id})`);
    return task;
  }

  async findByProject(projectId: string, page = 1, limit = 20, status?: TaskStatus) {
    const safeLimit = Math.min(limit, 100);
    const skip = (page - 1) * safeLimit;
    const filter: Record<string, unknown> = {
      projectId: new Types.ObjectId(projectId),
    };
    if (status) filter.status = status;

    const [data, total] = await Promise.all([
      this.taskModel
        .find(filter)
        .populate('assigneeUserId', 'fullName email avatarUrl')
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      this.taskModel.countDocuments(filter),
    ]);

    return {
      data,
      meta: { total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) },
    };
  }

  async findByAssignee(userId: string, page = 1, limit = 20) {
    const safeLimit = Math.min(limit, 100);
    const skip = (page - 1) * safeLimit;
    const filter = { assigneeUserId: new Types.ObjectId(userId) };

    const [data, total] = await Promise.all([
      this.taskModel
        .find(filter)
        .populate('projectId', 'name color')
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      this.taskModel.countDocuments(filter),
    ]);

    return {
      data,
      meta: { total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) },
    };
  }

  async findById(id: string): Promise<TaskDocument> {
    const task = await this.taskModel
      .findById(id)
      .populate('assigneeUserId', 'fullName email avatarUrl')
      .lean();
    if (!task) throw new NotFoundException(`Task '${id}' not found.`);
    return task as TaskDocument;
  }

  async update(
    id: string,
    updates: Partial<{
      title: string;
      description: string;
      status: TaskStatus;
      priority: TaskPriority;
      assigneeUserId: string;
      estimatedHours: number;
      dueDate: Date;
    }>,
  ) {
    const patch: Record<string, unknown> = { ...updates };
    if (updates.assigneeUserId) {
      patch.assigneeUserId = new Types.ObjectId(updates.assigneeUserId);
    }
    const updated = await this.taskModel
      .findByIdAndUpdate(id, { $set: patch }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException(`Task '${id}' not found.`);
    return updated;
  }

  async remove(id: string) {
    const deleted = await this.taskModel.findByIdAndDelete(id).lean();
    if (!deleted) throw new NotFoundException(`Task '${id}' not found.`);
    return { message: 'Task deleted successfully.' };
  }
}
