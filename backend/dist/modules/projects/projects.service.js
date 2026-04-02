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
var ProjectsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const project_schema_1 = require("./schemas/project.schema");
let ProjectsService = ProjectsService_1 = class ProjectsService {
    projectModel;
    logger = new common_1.Logger(ProjectsService_1.name);
    constructor(projectModel) {
        this.projectModel = projectModel;
    }
    async create(dto) {
        const project = await this.projectModel.create({
            ...dto,
            companyId: new mongoose_2.Types.ObjectId(dto.companyId),
        });
        this.logger.log(`Project '${dto.name}' created (${project._id})`);
        return project;
    }
    async findByCompany(companyId, page = 1, limit = 20, status) {
        const safeLimit = Math.min(limit, 100);
        const skip = (page - 1) * safeLimit;
        const filter = {
            companyId: new mongoose_2.Types.ObjectId(companyId),
        };
        if (status)
            filter.status = status;
        const [data, total] = await Promise.all([
            this.projectModel.find(filter).skip(skip).limit(safeLimit).lean(),
            this.projectModel.countDocuments(filter),
        ]);
        return {
            data,
            meta: { total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) },
        };
    }
    async findById(id) {
        const project = await this.projectModel.findById(id).lean();
        if (!project)
            throw new common_1.NotFoundException(`Project '${id}' not found.`);
        return project;
    }
    async update(id, updates) {
        const updated = await this.projectModel
            .findByIdAndUpdate(id, { $set: updates }, { new: true })
            .lean();
        if (!updated)
            throw new common_1.NotFoundException(`Project '${id}' not found.`);
        return updated;
    }
    async archive(id) {
        return this.update(id, { status: 'archived' });
    }
};
exports.ProjectsService = ProjectsService;
exports.ProjectsService = ProjectsService = ProjectsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(project_schema_1.Project.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], ProjectsService);
//# sourceMappingURL=projects.service.js.map