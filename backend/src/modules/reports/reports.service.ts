import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, PipelineStage } from 'mongoose';
import { TimeEntry, TimeEntryDocument } from '../time-entries/schemas/time-entry.schema';
import { ActivityLog, ActivityLogDocument } from '../activity/schemas/activity-log.schema';

/**
 * ReportsService
 * ──────────────
 * Provides pre-built MongoDB aggregation pipelines for all report views.
 *
 * Reports:
 *  1.  User time report       – total hours per day/week for one user
 *  2.  Project time report    – total time logged per project (company-wide)
 *  3.  Productivity report    – active vs idle ratio per user
 *  4.  Team leaderboard       – users ranked by total tracked hours
 *  5.  Daily time breakdown   – hours per day for a date range
 *  6.  Task time report       – time logged per task
 */
@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    @InjectModel(TimeEntry.name)
    private readonly timeEntryModel: Model<TimeEntryDocument>,
    @InjectModel(ActivityLog.name)
    private readonly activityLogModel: Model<ActivityLogDocument>,
  ) {}

  // ─────────────────────────────────────────────────────────────────────────
  // 1. USER TIME REPORT
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Total hours per day for a single user within a date range.
   * Used for the "My Time" dashboard widget and the weekly summary email.
   *
   * @returns Array of { date: string, totalSeconds: number }
   */
  async getUserTimeReport(userId: string, from: Date, to: Date) {
    this.logger.debug(`getUserTimeReport: user=${userId} from=${from} to=${to}`);

    return this.timeEntryModel.aggregate([
      {
        $match: {
          userId: new Types.ObjectId(userId),
          startedAt: { $gte: from, $lte: to },
          stoppedAt: { $ne: null }, // only completed entries
        },
      },
      {
        // Group by calendar date (YYYY-MM-DD) in UTC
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

  // ─────────────────────────────────────────────────────────────────────────
  // 2. PROJECT TIME REPORT
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Total time tracked per project for a company within a date range.
   * Used on the admin Project Report page.
   *
   * @returns Array of { projectId, projectName, totalSeconds, memberCount }
   */
  async getProjectTimeReport(companyId: string, from: Date, to: Date) {
    return this.timeEntryModel.aggregate([
      {
        $match: {
          startedAt: { $gte: from, $lte: to },
          stoppedAt: { $ne: null },
        },
      },
      // Join with the projects collection to get the project name
      {
        $lookup: {
          from: 'projects',
          localField: 'projectId',
          foreignField: '_id',
          as: 'project',
        },
      },
      { $unwind: { path: '$project', preserveNullAndEmptyArrays: false } },
      // Filter by companyId after the join
      {
        $match: {
          'project.companyId': new Types.ObjectId(companyId),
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

  // ─────────────────────────────────────────────────────────────────────────
  // 3. PRODUCTIVITY REPORT (Activity-based)
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Active vs idle time breakdown per user in a company.
   * Based on ActivityLog events, not time entries.
   *
   * @returns Array of { userId, fullName, activeSeconds, idleSeconds, activityPercent }
   */
  async getProductivityReport(companyId: string, from: Date, to: Date) {
    return this.activityLogModel.aggregate([
      {
        $match: {
          companyId: new Types.ObjectId(companyId),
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
      // Join with users to get names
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

  // ─────────────────────────────────────────────────────────────────────────
  // 4. TEAM LEADERBOARD
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Users in a company ranked by total tracked hours.
   * Displayed on the Team dashboard.
   *
   * @returns Array of { rank, userId, fullName, totalSeconds, totalHours }
   */
  async getTeamLeaderboard(companyId: string, from: Date, to: Date) {
    const pipeline: PipelineStage[] = [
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
      { $match: { 'project.companyId': new Types.ObjectId(companyId) } },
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

    // Add rank position
    return results.map((item, index) => ({ rank: index + 1, ...item }));
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 5. DAILY BREAKDOWN
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Hours worked per day across the whole company for a date range.
   * Used for the company-wide time bar chart.
   */
  async getCompanyDailyBreakdown(companyId: string, from: Date, to: Date) {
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
      { $match: { 'project.companyId': new Types.ObjectId(companyId) } },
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

  // ─────────────────────────────────────────────────────────────────────────
  // 6. TASK TIME REPORT
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Time logged per task within a project.
   * Used on the Project Detail page to show task-level time breakdown.
   */
  async getTaskTimeReport(projectId: string, from: Date, to: Date) {
    return this.timeEntryModel.aggregate([
      {
        $match: {
          projectId: new Types.ObjectId(projectId),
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
}
