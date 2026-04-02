import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Team, TeamDocument } from './schemas/team.schema';

/**
 * TeamsService
 * ────────────
 * CRUD for Team documents.
 * Teams group users within a company.
 */
@Injectable()
export class TeamsService {
  private readonly logger = new Logger(TeamsService.name);

  constructor(
    @InjectModel(Team.name) private readonly teamModel: Model<TeamDocument>,
  ) {}

  /** Create a new team */
  async create(dto: {
    companyId: string;
    name: string;
    description?: string;
    memberIds?: string[];
  }) {
    const team = await this.teamModel.create({
      companyId: new Types.ObjectId(dto.companyId),
      name: dto.name,
      description: dto.description ?? '',
      memberIds: (dto.memberIds ?? []).map((id) => new Types.ObjectId(id)),
    });
    this.logger.log(`Team '${dto.name}' created (${team._id})`);
    return team;
  }

  /** Get all teams for a company with pagination */
  async findByCompany(companyId: string, page = 1, limit = 20) {
    const safeLimit = Math.min(limit, 100);
    const skip = (page - 1) * safeLimit;
    const filter = { companyId: new Types.ObjectId(companyId) };

    const [data, total] = await Promise.all([
      this.teamModel
        .find(filter)
        .populate('memberIds', 'fullName email avatarUrl')
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      this.teamModel.countDocuments(filter),
    ]);

    return {
      data,
      meta: { total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) },
    };
  }

  async findById(id: string): Promise<TeamDocument> {
    const team = await this.teamModel
      .findById(id)
      .populate('memberIds', 'fullName email avatarUrl')
      .lean();
    if (!team) throw new NotFoundException(`Team '${id}' not found.`);
    return team as TeamDocument;
  }

  /** Add a user to a team */
  async addMember(teamId: string, userId: string) {
    const updated = await this.teamModel.findByIdAndUpdate(
      teamId,
      { $addToSet: { memberIds: new Types.ObjectId(userId) } },
      { new: true },
    );
    if (!updated) throw new NotFoundException(`Team '${teamId}' not found.`);
    return updated;
  }

  /** Remove a user from a team */
  async removeMember(teamId: string, userId: string) {
    const updated = await this.teamModel.findByIdAndUpdate(
      teamId,
      { $pull: { memberIds: new Types.ObjectId(userId) } },
      { new: true },
    );
    if (!updated) throw new NotFoundException(`Team '${teamId}' not found.`);
    return updated;
  }

  async remove(id: string) {
    const deleted = await this.teamModel.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundException(`Team '${id}' not found.`);
    return { message: 'Team deleted successfully.' };
  }
}
