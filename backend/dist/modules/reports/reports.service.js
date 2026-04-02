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
var ReportsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const time_entry_schema_1 = require("../time-entries/schemas/time-entry.schema");
const activity_log_schema_1 = require("../activity/schemas/activity-log.schema");
let ReportsService = ReportsService_1 = class ReportsService {
    timeEntryModel;
    activityLogModel;
    logger = new common_1.Logger(ReportsService_1.name);
    constructor(timeEntryModel, activityLogModel) {
        this.timeEntryModel = timeEntryModel;
        this.activityLogModel = activityLogModel;
    }
    async getUserTimeReport(userId, from, to) {
        this.logger.debug(`getUserTimeReport: user=${userId} from=${from} to=${to}`);
        return this.timeEntryModel.aggregate([
            {
                $match: {
                    userId: new mongoose_2.Types.ObjectId(userId),
                    startedAt: { $gte: from, $lte: to },
                    stoppedAt: { $ne: null },
                },
            },
            {
                $group: {
                    _id: {
                        $dateToString: { format: '%Y-%m-%d', date: '$startedAt' },
                    },
                    totalSeconds: { $sum: '$durationSeconds' },
                    entriesCount: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
            {
                $project: {
                    _id: 0,
                    date: '$_id',
                    totalSeconds: 1,
                    totalHours: { $round: [{ $divide: ['$totalSeconds', 3600] }, 2] },
                    entriesCount: 1,
                },
            },
        ]);
    }
    async getProjectTimeReport(companyId, from, to) {
        return this.timeEntryModel.aggregate([
            {
                $match: {
                    startedAt: { $gte: from, $lte: to },
                    stoppedAt: { $ne: null },
                },
            },
            {
                $lookup: {
                    from: 'projects',
                    localField: 'projectId',
                    foreignField: '_id',
                    as: 'project',
                },
            },
            { $unwind: { path: '$project', preserveNullAndEmptyArrays: false } },
            {
                $match: {
                    'project.companyId': new mongoose_2.Types.ObjectId(companyId),
                },
            },
            {
                $group: {
                    _id: '$projectId',
                    projectName: { $first: '$project.name' },
                    projectColor: { $first: '$project.color' },
                    totalSeconds: { $sum: '$durationSeconds' },
                    memberCount: { $addToSet: '$userId' },
                },
            },
            {
                $project: {
                    _id: 0,
                    projectId: '$_id',
                    projectName: 1,
                    projectColor: 1,
                    totalSeconds: 1,
                    totalHours: { $round: [{ $divide: ['$totalSeconds', 3600] }, 2] },
                    memberCount: { $size: '$memberCount' },
                },
            },
            { $sort: { totalSeconds: -1 } },
        ]);
    }
    async getProductivityReport(companyId, from, to) {
        return this.activityLogModel.aggregate([
            {
                $match: {
                    companyId: new mongoose_2.Types.ObjectId(companyId),
                    recordedAt: { $gte: from, $lte: to },
                },
            },
            {
                $group: {
                    _id: '$userId',
                    totalDuration: { $sum: '$durationSeconds' },
                    totalIdle: { $sum: '$idleSeconds' },
                },
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'user',
                },
            },
            { $unwind: { path: '$user', preserveNullAndEmptyArrays: false } },
            {
                $project: {
                    _id: 0,
                    userId: '$_id',
                    fullName: '$user.fullName',
                    email: '$user.email',
                    totalActiveSeconds: {
                        $max: [{ $subtract: ['$totalDuration', '$totalIdle'] }, 0],
                    },
                    totalIdleSeconds: '$totalIdle',
                    activityPercent: {
                        $cond: [
                            { $gt: ['$totalDuration', 0] },
                            {
                                $round: [
                                    {
                                        $multiply: [
                                            {
                                                $divide: [
                                                    { $subtract: ['$totalDuration', '$totalIdle'] },
                                                    '$totalDuration',
                                                ],
                                            },
                                            100,
                                        ],
                                    },
                                    1,
                                ],
                            },
                            0,
                        ],
                    },
                },
            },
            { $sort: { totalActiveSeconds: -1 } },
        ]);
    }
    async getTeamLeaderboard(companyId, from, to) {
        const pipeline = [
            {
                $match: {
                    startedAt: { $gte: from, $lte: to },
                    stoppedAt: { $ne: null },
                },
            },
            {
                $lookup: {
                    from: 'projects',
                    localField: 'projectId',
                    foreignField: '_id',
                    as: 'project',
                },
            },
            { $unwind: { path: '$project', preserveNullAndEmptyArrays: false } },
            { $match: { 'project.companyId': new mongoose_2.Types.ObjectId(companyId) } },
            {
                $group: {
                    _id: '$userId',
                    totalSeconds: { $sum: '$durationSeconds' },
                },
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'user',
                },
            },
            { $unwind: { path: '$user', preserveNullAndEmptyArrays: false } },
            {
                $project: {
                    _id: 0,
                    userId: '$_id',
                    fullName: '$user.fullName',
                    avatarUrl: '$user.avatarUrl',
                    totalSeconds: 1,
                    totalHours: { $round: [{ $divide: ['$totalSeconds', 3600] }, 2] },
                },
            },
            { $sort: { totalSeconds: -1 } },
            { $limit: 20 },
        ];
        const results = await this.timeEntryModel.aggregate(pipeline);
        return results.map((item, index) => ({ rank: index + 1, ...item }));
    }
    async getCompanyDailyBreakdown(companyId, from, to) {
        return this.timeEntryModel.aggregate([
            {
                $match: {
                    startedAt: { $gte: from, $lte: to },
                    stoppedAt: { $ne: null },
                },
            },
            {
                $lookup: {
                    from: 'projects',
                    localField: 'projectId',
                    foreignField: '_id',
                    as: 'project',
                },
            },
            { $unwind: { path: '$project', preserveNullAndEmptyArrays: false } },
            { $match: { 'project.companyId': new mongoose_2.Types.ObjectId(companyId) } },
            {
                $group: {
                    _id: {
                        $dateToString: { format: '%Y-%m-%d', date: '$startedAt' },
                    },
                    totalSeconds: { $sum: '$durationSeconds' },
                    activeUsers: { $addToSet: '$userId' },
                },
            },
            {
                $project: {
                    _id: 0,
                    date: '$_id',
                    totalSeconds: 1,
                    totalHours: { $round: [{ $divide: ['$totalSeconds', 3600] }, 2] },
                    activeUserCount: { $size: '$activeUsers' },
                },
            },
            { $sort: { date: 1 } },
        ]);
    }
    async getTaskTimeReport(projectId, from, to) {
        return this.timeEntryModel.aggregate([
            {
                $match: {
                    projectId: new mongoose_2.Types.ObjectId(projectId),
                    startedAt: { $gte: from, $lte: to },
                    stoppedAt: { $ne: null },
                },
            },
            {
                $group: {
                    _id: '$taskId',
                    totalSeconds: { $sum: '$durationSeconds' },
                    loggedBy: { $addToSet: '$userId' },
                },
            },
            {
                $lookup: {
                    from: 'tasks',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'task',
                },
            },
            { $unwind: { path: '$task', preserveNullAndEmptyArrays: false } },
            {
                $project: {
                    _id: 0,
                    taskId: '$_id',
                    taskTitle: '$task.title',
                    taskStatus: '$task.status',
                    totalSeconds: 1,
                    totalHours: { $round: [{ $divide: ['$totalSeconds', 3600] }, 2] },
                    loggedByCount: { $size: '$loggedBy' },
                },
            },
            { $sort: { totalSeconds: -1 } },
        ]);
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = ReportsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(time_entry_schema_1.TimeEntry.name)),
    __param(1, (0, mongoose_1.InjectModel)(activity_log_schema_1.ActivityLog.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], ReportsService);
//# sourceMappingURL=reports.service.js.map