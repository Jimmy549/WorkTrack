import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { TimeEntry, TimeEntryDocument } from '../time-entries/schemas/time-entry.schema';
import { User, UserDocument } from '../users/schemas/user.schema';

/**
 * DashboardService
 * ────────────────
 * Provides real-time (or near-real-time) aggregated metrics
 * for the admin and employee dashboard views.
 *
 * Queries are lightweight and hit indexed fields only.
 * For heavier reports see ReportsService.
 */
@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  constructor(
    @InjectModel(TimeEntry.name)
    private readonly timeEntryModel: Model<TimeEntryDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  /**
   * Company-level overview widget data.
   * Returns:
   *  - activeUsers           : users with a currently running timer
   *  - runningTimers         : count of active (stoppedAt: null) timers
   *  - totalTrackedTodaySeconds : sum of durationSeconds for today's completed timers (UTC)
   *  - totalMembersCount     : total active users in the company
   *
   * @param companyId - Company MongoDB _id string
   */
  async getCompanyOverview(companyId: string) {
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);

    // Get all user IDs in this company for sub-queries
    const companyUsers = await this.userModel
      .find({ companyId: new Types.ObjectId(companyId), isActive: true })
      .select('_id')
      .lean();

    const userIds = companyUsers.map((u) => u._id);

    // Count currently running timers (stoppedAt = null)
    const runningTimers = await this.timeEntryModel.countDocuments({
      userId: { $in: userIds },
      stoppedAt: null,
    });

    // Distinct users who have a running timer right now
    const activeUserDocs = await this.timeEntryModel
      .distinct('userId', { userId: { $in: userIds }, stoppedAt: null });

    // Total seconds tracked today across the whole company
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

  /**
   * Personal dashboard stats for an employee.
   * Returns today's tracked seconds and the current running timer if any.
   *
   * @param userId - Authenticated user's MongoDB _id
   */
  async getMyOverview(userId: string) {
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);

    const [todayAgg, runningTimer] = await Promise.all([
      this.timeEntryModel.aggregate([
        {
          $match: {
            userId: new Types.ObjectId(userId),
            startedAt: { $gte: startOfDay },
            stoppedAt: { $ne: null },
          },
        },
        { $group: { _id: null, totalSeconds: { $sum: '$durationSeconds' } } },
      ]),
      this.timeEntryModel
        .findOne({ userId: new Types.ObjectId(userId), stoppedAt: null })
        .populate('taskId', 'title')
        .populate('projectId', 'name color')
        .lean(),
    ]);

    return {
      trackedTodaySeconds: todayAgg[0]?.totalSeconds ?? 0,
      runningTimer: runningTimer ?? null,
    };
  }
}
