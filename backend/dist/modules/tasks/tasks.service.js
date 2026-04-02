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
var TasksService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TasksService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const task_schema_1 = require("./schemas/task.schema");
let TasksService = TasksService_1 = class TasksService {
    taskModel;
    logger = new common_1.Logger(TasksService_1.name);
    constructor(taskModel) {
        this.taskModel = taskModel;
    }
    async create(dto) {
        const task = await this.taskModel.create({
            ...dto,
            projectId: new mongoose_2.Types.ObjectId(dto.projectId),
            assigneeUserId: dto.assigneeUserId
                ? new mongoose_2.Types.ObjectId(dto.assigneeUserId)
                : undefined,
        });
        this.logger.log(`Task '${dto.title}' created (${task._id})`);
        return task;
    }
    async findByProject(projectId, page = 1, limit = 20, status) {
        const safeLimit = Math.min(limit, 100);
        const skip = (page - 1) * safeLimit;
        const filter = {
            projectId: new mongoose_2.Types.ObjectId(projectId),
        };
        if (status)
            filter.status = status;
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
    async findByAssignee(userId, page = 1, limit = 20) {
        const safeLimit = Math.min(limit, 100);
        const skip = (page - 1) * safeLimit;
        const filter = { assigneeUserId: new mongoose_2.Types.ObjectId(userId) };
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
    async findById(id) {
        const task = await this.taskModel
            .findById(id)
            .populate('assigneeUserId', 'fullName email avatarUrl')
            .lean();
        if (!task)
            throw new common_1.NotFoundException(`Task '${id}' not found.`);
        return task;
    }
    async update(id, updates) {
        const patch = { ...updates };
        if (updates.assigneeUserId) {
            patch.assigneeUserId = new mongoose_2.Types.ObjectId(updates.assigneeUserId);
        }
        const updated = await this.taskModel
            .findByIdAndUpdate(id, { $set: patch }, { new: true })
            .lean();
        if (!updated)
            throw new common_1.NotFoundException(`Task '${id}' not found.`);
        return updated;
    }
    async remove(id) {
        const deleted = await this.taskModel.findByIdAndDelete(id).lean();
        if (!deleted)
            throw new common_1.NotFoundException(`Task '${id}' not found.`);
        return { message: 'Task deleted successfully.' };
    }
};
exports.TasksService = TasksService;
exports.TasksService = TasksService = TasksService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(task_schema_1.Task.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], TasksService);
//# sourceMappingURL=tasks.service.js.map