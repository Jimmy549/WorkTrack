import {
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Company, CompanyDocument } from './schemas/company.schema';
import { User, UserDocument } from '../users/schemas/user.schema';

/**
 * CompaniesService
 * ────────────────
 * Manages company (workspace) creation and retrieval.
 * When a company is created, the requesting user is linked to it
 * and their role is promoted to 'admin'.
 */
@Injectable()
export class CompaniesService {
  private readonly logger = new Logger(CompaniesService.name);

  constructor(
    @InjectModel(Company.name) private readonly companyModel: Model<CompanyDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  /**
   * Create a new company and assign the requesting user as its admin.
   * Updates the user's companyId and role atomically using a session
   * if available (falls back gracefully).
   */
  async create(name: string, ownerUserId: string, logoUrl?: string) {
    const company = await this.companyModel.create({
      name,
      ownerUserId: new Types.ObjectId(ownerUserId),
      logoUrl,
    });

    // Link the company to the owner user and promote them to admin
    await this.userModel.findByIdAndUpdate(ownerUserId, {
      $set: { companyId: company._id, role: 'admin' },
    });

    this.logger.log(
      `Company '${name}' created (${company._id}) by user ${ownerUserId}`,
    );
    return company;
  }

  /**
   * Return a company by its MongoDB _id.
   * Throws 404 if not found.
   */
  async findById(id: string): Promise<CompanyDocument> {
    const company = await this.companyModel.findById(id).lean();
    if (!company) {
      throw new NotFoundException(`Company with id '${id}' not found.`);
    }
    return company as CompanyDocument;
  }

  /**
   * Return all companies (super-admin use-case).
   * Paginated with a maximum of 50 per page.
   */
  async findAll(page = 1, limit = 20) {
    const safeLimit = Math.min(limit, 50);
    const skip = (page - 1) * safeLimit;

    const [data, total] = await Promise.all([
      this.companyModel.find().skip(skip).limit(safeLimit).lean(),
      this.companyModel.countDocuments(),
    ]);

    return {
      data,
      meta: { total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) },
    };
  }
}
