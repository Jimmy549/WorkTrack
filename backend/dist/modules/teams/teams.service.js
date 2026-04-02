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
var TeamsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TeamsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const team_schema_1 = require("./schemas/team.schema");
let TeamsService = TeamsService_1 = class TeamsService {
    teamModel;
    logger = new common_1.Logger(TeamsService_1.name);
    constructor(teamModel) {
        this.teamModel = teamModel;
    }
    async create(dto) {
        const team = await this.teamModel.create({
            companyId: new mongoose_2.Types.ObjectId(dto.companyId),
            name: dto.name,
            description: dto.description ?? '',
            memberIds: (dto.memberIds ?? []).map((id) => new mongoose_2.Types.ObjectId(id)),
        });
        this.logger.log(`Team '${dto.name}' created (${team._id})`);
        return team;
    }
    async findByCompany(companyId, page = 1, limit = 20) {
        const safeLimit = Math.min(limit, 100);
        const skip = (page - 1) * safeLimit;
        const filter = { companyId: new mongoose_2.Types.ObjectId(companyId) };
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
    async findById(id) {
        const team = await this.teamModel
            .findById(id)
            .populate('memberIds', 'fullName email avatarUrl')
            .lean();
        if (!team)
            throw new common_1.NotFoundException(`Team '${id}' not found.`);
        return team;
    }
    async addMember(teamId, userId) {
        const updated = await this.teamModel.findByIdAndUpdate(teamId, { $addToSet: { memberIds: new mongoose_2.Types.ObjectId(userId) } }, { new: true });
        if (!updated)
            throw new common_1.NotFoundException(`Team '${teamId}' not found.`);
        return updated;
    }
    async removeMember(teamId, userId) {
        const updated = await this.teamModel.findByIdAndUpdate(teamId, { $pull: { memberIds: new mongoose_2.Types.ObjectId(userId) } }, { new: true });
        if (!updated)
            throw new common_1.NotFoundException(`Team '${teamId}' not found.`);
        return updated;
    }
    async remove(id) {
        const deleted = await this.teamModel.findByIdAndDelete(id);
        if (!deleted)
            throw new common_1.NotFoundException(`Team '${id}' not found.`);
        return { message: 'Team deleted successfully.' };
    }
};
exports.TeamsService = TeamsService;
exports.TeamsService = TeamsService = TeamsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(team_schema_1.Team.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], TeamsService);
//# sourceMappingURL=teams.service.js.map