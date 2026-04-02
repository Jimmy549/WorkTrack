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
var TimeEntriesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TimeEntriesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const time_entry_schema_1 = require("./schemas/time-entry.schema");
let TimeEntriesService = TimeEntriesService_1 = class TimeEntriesService {
    timeEntryModel;
    logger = new common_1.Logger(TimeEntriesService_1.name);
    constructor(timeEntryModel) {
        this.timeEntryModel = timeEntryModel;
    }
    async start(userId, taskId, projectId, note) {
        const running = await this.timeEntryModel.findOne({
            userId: new mongoose_2.Types.ObjectId(userId),
            stoppedAt: null,
        });
        if (running) {
            throw new common_1.BadRequestException(`You already have an active timer (entry id: ${running._id}). Stop it before starting a new one.`);
        }
        const entry = await this.timeEntryModel.create({
            userId: new mongoose_2.Types.ObjectId(userId),
            taskId: new mongoose_2.Types.ObjectId(taskId),
            projectId: new mongoose_2.Types.ObjectId(projectId),
            startedAt: new Date(),
            note: note ?? '',
            isManual: false,
        });
        this.logger.log(`Timer started: user=${userId} task=${taskId} entry=${entry._id}`);
        return entry;
    }
    async stop(entryId, userId) {
        const entry = await this.timeEntryModel.findById(entryId);
        if (!entry) {
            throw new common_1.NotFoundException(`Time entry '${entryId}' not found.`);
        }
        if (entry.userId.toString() !== userId) {
            throw new common_1.BadRequestException('You cannot stop a timer that does not belong to you.');
        }
        if (entry.stoppedAt) {
            throw new common_1.BadRequestException(`Timer for entry '${entryId}' is already stopped.`);
        }
        const stoppedAt = new Date();
        const durationSeconds = Math.max(0, Math.floor((stoppedAt.getTime() - entry.startedAt.getTime()) / 1000));
        entry.stoppedAt = stoppedAt;
        entry.durationSeconds = durationSeconds;
        await entry.save();
        this.logger.log(`Timer stopped: entry=${entryId} duration=${durationSeconds}s`);
        return entry;
    }
    async addManual(dto) {
        if (dto.stoppedAt <= dto.startedAt) {
            throw new common_1.BadRequestException('stoppedAt must be after startedAt for a manual entry.');
        }
        const durationSeconds = Math.floor((new Date(dto.stoppedAt).getTime() - new Date(dto.startedAt).getTime()) / 1000);
        const entry = await this.timeEntryModel.create({
            userId: new mongoose_2.Types.ObjectId(dto.userId),
            taskId: new mongoose_2.Types.ObjectId(dto.taskId),
            projectId: new mongoose_2.Types.ObjectId(dto.projectId),
            startedAt: dto.startedAt,
            stoppedAt: dto.stoppedAt,
            durationSeconds,
            note: dto.note ?? '',
            isManual: true,
        });
        this.logger.log(`Manual time entry added: user=${dto.userId} entry=${entry._id}`);
        return entry;
    }
    async findByUser(userId, page = 1, limit = 20, from, to) {
        const safeLimit = Math.min(limit, 100);
        const skip = (page - 1) * safeLimit;
        const filter = {
            userId: new mongoose_2.Types.ObjectId(userId),
        };
        if (from || to) {
            filter.startedAt = {};
            if (from)
                filter.startedAt.$gte = from;
            if (to)
                filter.startedAt.$lte = to;
        }
        const [data, total] = await Promise.all([
            this.timeEntryModel
                .find(filter)
                .populate('taskId', 'title')
                .populate('projectId', 'name color')
                .sort({ startedAt: -1 })
                .skip(skip)
                .limit(safeLimit)
                .lean(),
            this.timeEntryModel.countDocuments(filter),
        ]);
        return {
            data,
            meta: { total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) },
        };
    }
    async getRunning(userId) {
        return this.timeEntryModel
            .findOne({ userId: new mongoose_2.Types.ObjectId(userId), stoppedAt: null })
            .populate('taskId', 'title')
            .populate('projectId', 'name color')
            .lean();
    }
    async remove(entryId, userId, isAdmin) {
        const entry = await this.timeEntryModel.findById(entryId);
        if (!entry)
            throw new common_1.NotFoundException(`Time entry '${entryId}' not found.`);
        if (!isAdmin && entry.userId.toString() !== userId) {
            throw new common_1.BadRequestException('You cannot delete a time entry that does not belong to you.');
        }
        await entry.deleteOne();
        return { message: 'Time entry deleted successfully.' };
    }
};
exports.TimeEntriesService = TimeEntriesService;
exports.TimeEntriesService = TimeEntriesService = TimeEntriesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(time_entry_schema_1.TimeEntry.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], TimeEntriesService);
//# sourceMappingURL=time-entries.service.js.map