import {
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Project, ProjectDocument, ProjectStatus } from './schemas/project.schema';

/**
 * ProjectsService
 * ───────────────
 * CRUD + pagination for Project documents.
 * All projects are scoped to a company.
 */
@Injectable()
export class ProjectsService {
  private readonly logger = new Logger(ProjectsService.name);

  constructor(
    @InjectModel(Project.name) private readonly projectModel: Model<ProjectDocument>,
  ) {}

  /** Create a new project under a company */
  async create(dto: {
    companyId: string;
    name: string;
    description?: string;
    color?: string;
    budgetHours?: number;
    deadline?: Date;
  }) {
    const project = await this.projectModel.create({
      ...dto,
      companyId: new Types.ObjectId(dto.companyId),
    });
    this.logger.log(`Project '${dto.name}' created (${project._id})`);
    return project;
  }

  /**
   * Get paginated list of projects for a company.
   * Optionally filter by status.
   */
  async findByCompany(
    companyId: string,
    page = 1,
    limit = 20,
    status?: ProjectStatus,
  ) {
    const safeLimit = Math.min(limit, 100);
    const skip = (page - 1) * safeLimit;
    const filter: Record<string, unknown> = {
      companyId: new Types.ObjectId(companyId),
    };
    if (status) filter.status = status;

    const [data, total] = await Promise.all([
      this.projectModel.find(filter).skip(skip).limit(safeLimit).lean(),
      this.projectModel.countDocuments(filter),
    ]);

    return {
      data,
      meta: { total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) },
    };
  }

  /** Get a single project by ID. Throws 404 if not found. */
  async findById(id: string): Promise<ProjectDocument> {
    const project = await this.projectModel.findById(id).lean();
    if (!project) throw new NotFoundException(`Project '${id}' not found.`);
    return project as ProjectDocument;
  }

  /** Update project fields */
  async update(
    id: string,
    updates: Partial<{
      name: string;
      description: string;
      status: ProjectStatus;
      color: string;
      budgetHours: number;
      deadline: Date;
    }>,
  ) {
    const updated = await this.projectModel
      .findByIdAndUpdate(id, { $set: updates }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException(`Project '${id}' not found.`);
    return updated;
  }

  /** Soft-archive a project by setting status to 'archived' */
  async archive(id: string) {
    return this.update(id, { status: 'archived' });
  }
}
