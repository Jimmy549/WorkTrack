import {
  Injectable,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, PipelineStage } from 'mongoose';
import {
  ActivityLog,
  ActivityLogDocument,
  ActivityType,
} from './schemas/activity-log.schema';

/**
 * ActivityService
 * ───────────────
 * Handles ingestion and aggregation of activity events from the
 * WorkTrackPro desktop agent.
 *
 * Event types supported:
 *  - keyboard  : keystroke counts per sampling window
 *  - mouse     : mouse event counts per sampling window
 *  - idle      : idle seconds per sampling window
 *  - web       : URL / domain visited
 *  - app       : application name + window title
 *
 * Aggregation pipelines power the Reports and Dashboard modules.
 */
@Injectable()
export class ActivityService {
  private readonly logger = new Logger(ActivityService.name);

  constructor(
    @InjectModel(ActivityLog.name)
    private readonly activityLogModel: Model<ActivityLogDocument>,
  ) {}

  // ─────────────────────────────────────────────────────────────────────────
  // INGEST
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Ingest a single activity event from the desktop agent.
   *
   * @param userId    - Authenticated user's MongoDB _id
   * @param companyId - User's company _id (de-normalised for company-wide reports)
   * @param type      - Activity event type
   * @param recordedAt - Start timestamp of the sampling window
   * @param payload   - Type-specific fields (keystrokes, mouseEvents, etc.)
   */
  async ingest(dto: {
    userId: string;
    companyId: string;
    type: ActivityType;
    recordedAt: Date;
    keystrokeCount?: number;
    mouseEventCount?: number;
    idleSeconds?: number;
    url?: string;
    domain?: string;
    appName?: string;
    windowTitle?: string;
    durationSeconds?: number;
  }): Promise<ActivityLogDocument> {
    const doc = await this.activityLogModel.create({
      userId: new Types.ObjectId(dto.userId),
      companyId: new Types.ObjectId(dto.companyId),
      type: dto.type,
      recordedAt: new Date(dto.recordedAt),
      keystrokeCount: dto.keystrokeCount ?? 0,
      mouseEventCount: dto.mouseEventCount ?? 0,
      idleSeconds: dto.idleSeconds ?? 0,
      url: dto.url ?? undefined,
      domain: dto.domain ?? undefined,
      appName: dto.appName ?? undefined,
      windowTitle: dto.windowTitle ?? undefined,
      durationSeconds: dto.durationSeconds ?? 60,
    });

    this.logger.debug(
      `Activity ingested: user=${dto.userId} type=${dto.type} at=${dto.recordedAt}`,
    );
    return doc;
  }

  /**
   * Bulk ingest: accept multiple activity events in a single API call.
   * Desktop agents batch events to reduce HTTP overhead.
   *
   * @param entries - Array of activity event payloads (max 200 per call)
   */
  async bulkIngest(
    entries: Array<{
      userId: string;
      companyId: string;
      type: ActivityType;
      recordedAt: Date;
      keystrokeCount?: number;
      mouseEventCount?: number;
      idleSeconds?: number;
      url?: string;
      domain?: string;
      appName?: string;
      windowTitle?: string;
      durationSeconds?: number;
    }>,
  ) {
    if (entries.length > 200) {
      throw new BadRequestException(
        'Maximum 200 activity events per bulk ingest request.',
      );
    }

    const docs = entries.map((e) => ({
      userId: new Types.ObjectId(e.userId),
      companyId: new Types.ObjectId(e.companyId),
      type: e.type,
      recordedAt: new Date(e.recordedAt),
      keystrokeCount: e.keystrokeCount ?? 0,
      mouseEventCount: e.mouseEventCount ?? 0,
      idleSeconds: e.idleSeconds ?? 0,
      url: e.url ?? undefined,
      domain: e.domain ?? undefined,
      appName: e.appName ?? undefined,
      windowTitle: e.windowTitle ?? undefined,
      durationSeconds: e.durationSeconds ?? 60,
    }));

    await this.activityLogModel.insertMany(docs, { ordered: false });
    this.logger.log(`Bulk ingested ${docs.length} activity events`);
    return { inserted: docs.length };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // AGGREGATION PIPELINES
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Activity summary for a user in a date range.
   * Returns:
   *  - totalActiveSeconds  : sum of (durationSeconds - idleSeconds) for keyboard/mouse events
   *  - totalIdleSeconds    : sum of idleSeconds
   *  - activityPercent     : activeSeconds / (activeSeconds + idleSeconds) * 100
   *  - topApps             : top 5 applications by time spent
   *  - topDomains          : top 5 web domains by time spent
   */
  async getUserSummary(userId: string, from: Date, to: Date) {
    const matchStage: PipelineStage = {
      $match: {
        userId: new Types.ObjectId(userId),
        recordedAt: { $gte: from, $lte: to },
      },
    };

    // ── Compute totals ─────────────────────────────────────────────────────
    const totals = await this.activityLogModel.aggregate([
      matchStage,
      {
        $group: {
          _id: null,
          totalDurationSeconds: { $sum: '$durationSeconds' },
          totalIdleSeconds: { $sum: '$idleSeconds' },
          totalKeystrokes: { $sum: '$keystrokeCount' },
          totalMouseEvents: { $sum: '$mouseEventCount' },
        },
      },
    ]);

    const totalDuration = totals[0]?.totalDurationSeconds ?? 0;
    const totalIdle = totals[0]?.totalIdleSeconds ?? 0;
    const totalActive = Math.max(0, totalDuration - totalIdle);
    const activityPercent =
      totalDuration > 0 ? Math.round((totalActive / totalDuration) * 100) : 0;

    // ── Top apps ───────────────────────────────────────────────────────────
    const topApps = await this.activityLogModel.aggregate([
      { ...matchStage, $match: { ...matchStage.$match, type: 'app', appName: { $ne: null } } },
      {
        $group: {
          _id: '$appName',
          totalSeconds: { $sum: '$durationSeconds' },
        },
      },
      { $sort: { totalSeconds: -1 } },
      { $limit: 5 },
      { $project: { _id: 0, appName: '$_id', totalSeconds: 1 } },
    ]);

    // ── Top domains ────────────────────────────────────────────────────────
    const topDomains = await this.activityLogModel.aggregate([
      { ...matchStage, $match: { ...matchStage.$match, type: 'web', domain: { $ne: null } } },
      {
        $group: {
          _id: '$domain',
          totalSeconds: { $sum: '$durationSeconds' },
        },
      },
      { $sort: { totalSeconds: -1 } },
      { $limit: 5 },
      { $project: { _id: 0, domain: '$_id', totalSeconds: 1 } },
    ]);

    return {
      from,
      to,
      totalActiveSeconds: totalActive,
      totalIdleSeconds: totalIdle,
      activityPercent,
      totalKeystrokes: totals[0]?.totalKeystrokes ?? 0,
      totalMouseEvents: totals[0]?.totalMouseEvents ?? 0,
      topApps,
      topDomains,
    };
  }

  /**
   * Hourly activity breakdown for a user on a specific date.
   * Returns an array of { hour: 0-23, activeSeconds, idleSeconds }
   * used to render the daily activity heatmap.
   */
  async getHourlyBreakdown(userId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.activityLogModel.aggregate([
      {
        $match: {
          userId: new Types.ObjectId(userId),
          recordedAt: { $gte: startOfDay, $lte: endOfDay },
        },
      },
      {
        $group: {
          _id: { $hour: '$recordedAt' },
          activeSeconds: {
            $sum: { $subtract: ['$durationSeconds', '$idleSeconds'] },
          },
          idleSeconds: { $sum: '$idleSeconds' },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          hour: '$_id',
          activeSeconds: 1,
          idleSeconds: 1,
        },
      },
    ]);
  }

  /**
   * Company-wide app usage report: top applications across all users.
   * Used on the admin dashboard to see what software the team is using.
   */
  async getCompanyAppUsage(companyId: string, from: Date, to: Date) {
    return this.activityLogModel.aggregate([
      {
        $match: {
          companyId: new Types.ObjectId(companyId),
          type: 'app',
          appName: { $ne: null },
          recordedAt: { $gte: from, $lte: to },
        },
      },
      {
        $group: {
          _id: '$appName',
          totalSeconds: { $sum: '$durationSeconds' },
          userCount: { $addToSet: '$userId' },
        },
      },
      {
        $project: {
          _id: 0,
          appName: '$_id',
          totalSeconds: 1,
          userCount: { $size: '$userCount' },
        },
      },
      { $sort: { totalSeconds: -1 } },
      { $limit: 20 },
    ]);
  }
}
