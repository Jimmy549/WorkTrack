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
var DashboardService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const time_entry_schema_1 = require("../time-entries/schemas/time-entry.schema");
const user_schema_1 = require("../users/schemas/user.schema");
let DashboardService = DashboardService_1 = class DashboardService {
    timeEntryModel;
    userModel;
    logger = new common_1.Logger(DashboardService_1.name);
    constructor(timeEntryModel, userModel) {
        this.timeEntryModel = timeEntryModel;
        this.userModel = userModel;
    }
    async getCompanyOverview(companyId) {
        const startOfDay = new Date();
        startOfDay.setUTCHours(0, 0, 0, 0);
        const companyUsers = await this.userModel
            .find({ companyId: new mongoose_2.Types.ObjectId(companyId), isActive: true })
            .select('_id')
            .lean();
        const userIds = companyUsers.map((u) => u._id);
        const runningTimers = await this.timeEntryModel.countDocuments({
            userId: { $in: userIds },
            stoppedAt: null,
        });
        const activeUserDocs = await this.timeEntryModel
            .distinct('userId', { userId: { $in: userIds }, stoppedAt: null });
        const todayAgg = await this.timeEntryModel.aggregate([
            {
                $match: {
                    userId: { $in: userIds },
                    startedAt: { $gte: startOfDay },
                    stoppedAt: { $ne: null },
                },
            },
            { $group: { _id: null, totalSeconds: { $sum: '$durationSeconds' } } },
        ]);
        return {
            activeUsers: activeUserDocs.length,
            runningTimers,
            totalTrackedTodaySeconds: todayAgg[0]?.totalSeconds ?? 0,
            totalMembersCount: companyUsers.length,
        };
    }
    async getMyOverview(userId) {
        const startOfDay = new Date();
        startOfDay.setUTCHours(0, 0, 0, 0);
        const [todayAgg, runningTimer] = await Promise.all([
            this.timeEntryModel.aggregate([
                {
                    $match: {
                        userId: new mongoose_2.Types.ObjectId(userId),
                        startedAt: { $gte: startOfDay },
                        stoppedAt: { $ne: null },
                    },
                },
                { $group: { _id: null, totalSeconds: { $sum: '$durationSeconds' } } },
            ]),
            this.timeEntryModel
                .findOne({ userId: new mongoose_2.Types.ObjectId(userId), stoppedAt: null })
                .populate('taskId', 'title')
                .populate('projectId', 'name color')
                .lean(),
        ]);
        return {
            trackedTodaySeconds: todayAgg[0]?.totalSeconds ?? 0,
            runningTimer: runningTimer ?? null,
        };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = DashboardService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(time_entry_schema_1.TimeEntry.name)),
    __param(1, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map