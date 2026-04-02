"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var CompaniesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompaniesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const company_schema_1 = require("./schemas/company.schema");
const user_schema_1 = require("../users/schemas/user.schema");
let CompaniesService = CompaniesService_1 = class CompaniesService {
    companyModel;
    userModel;
    logger = new common_1.Logger(CompaniesService_1.name);
    constructor(companyModel, userModel) {
        this.companyModel = companyModel;
        this.userModel = userModel;
    }
    async create(name, ownerUserId, logoUrl) {
        const company = await this.companyModel.create({
            name,
            ownerUserId: new mongoose_2.Types.ObjectId(ownerUserId),
            logoUrl,
        });
        await this.userModel.findByIdAndUpdate(ownerUserId, {
            $set: { companyId: company._id, role: 'admin' },
        });
        this.logger.log(`Company '${name}' created (${company._id}) by user ${ownerUserId}`);
        return company;
    }
    async findById(id) {
        const company = await this.companyModel.findById(id).lean();
        if (!company) {
            throw new common_1.NotFoundException(`Company with id '${id}' not found.`);
        }
        return company;
    }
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
};
exports.CompaniesService = CompaniesService;
exports.CompaniesService = CompaniesService = CompaniesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(company_schema_1.Company.name)),
    __param(1, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], CompaniesService);
//# sourceMappingURL=companies.service.js.map