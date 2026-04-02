import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  AttendanceLog,
  AttendanceLogDocument,
  AttendanceStatus,
} from './schemas/attendance-log.schema';

/**
 * AttendanceService
 * ─────────────────
 * Handles employee clock-in / clock-out and attendance reporting.
 *
 * Business Rules:
 *  - A user can only have ONE open session (clockOutAt = null) at a time
 *  - Late detection: if clockInAt hour > 9:00 AM → status = 'late'
 *  - Half-day detection: if durationSeconds < 4h (14400s) → status = 'half-day'
 *  - WFH / on-leave are set manually by the employee or manager
 */
@Injectable()
export class AttendanceService {
  private readonly logger = new Logger(AttendanceService.name);

  /** Standard work day to detect late arrivals (24h format) */
  private readonly WORK_START_HOUR = 9;
  /** Grace period in minutes before a user is considered 'late' */
  private readonly LATE_GRACE_MINUTES = 15;
  /** Minimum seconds for a full day (4 hours by default) */
  private readonly HALF_DAY_THRESHOLD_SECONDS = 4 * 3600;

  constructor(
    @InjectModel(AttendanceLog.name)
    private readonly attendanceModel: Model<AttendanceLogDocument>,
  ) {}

  // ──────────────────────────────────────────────────────────────────────────
  // CLOCK IN
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * Record a clock-in for the user.
   * Throws 409 if the user already has an open session for today.
   */
  async clockIn(dto: {
    userId: string;
    companyId: string;
    teamId?: string;
    note?: string;
    ipAddress?: string;
    status?: 'present' | 'wfh';
  }): Promise<AttendanceLogDocument> {
    const clockInAt = new Date();
    const date = this.toDateString(clockInAt);

    // Prevent duplicate open sessions
    const existing = await this.attendanceModel.findOne({
      userId: new Types.ObjectId(dto.userId),
      date,
      clockOutAt: null,
    });

    if (existing) {
      throw new ConflictException(
        `You are already clocked in for today (session id: ${existing._id}). Clock out first.`,
      );
    }

    // Determine status automatically unless overridden
    const autoStatus = this.determineClockInStatus(clockInAt);
    const status = dto.status ?? autoStatus;

    const record = await this.attendanceModel.create({
      userId: new Types.ObjectId(dto.userId),
      companyId: new Types.ObjectId(dto.companyId),
      teamId: dto.teamId ? new Types.ObjectId(dto.teamId) : undefined,
      date,
      clockInAt,
      status,
      note: dto.note ?? '',
      ipAddress: dto.ipAddress ?? undefined,
    });

    this.logger.log(
      `Clock-in: user=${dto.userId} date=${date} status=${status}`,
    );
    return record;
  }

  // ──────────────────────────────────────────────────────────────────────────
  // CLOCK OUT
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * Record a clock-out for an open attendance session.
   * Computes duration and updates status to 'half-day' if under threshold.
   */
  async clockOut(
    sessionId: string,
    userId: string,
    note?: string,
  ): Promise<AttendanceLogDocument> {
    const record = await this.attendanceModel.findById(sessionId);
    if (!record) {
      throw new NotFoundException(`Attendance session '${sessionId}' not found.`);
    }

    if (record.userId.toString() !== userId) {
      throw new BadRequestException(
        'You cannot clock out a session that does not belong to you.',
      );
    }

    if (record.clockOutAt) {
      throw new BadRequestException(
        `Session '${sessionId}' is already closed.`,
      );
    }

    const clockOutAt = new Date();
    const durationSeconds = Math.max(
      0,
      Math.floor((clockOutAt.getTime() - record.clockInAt.getTime()) / 1000),
    );

    // Downgrade status to half-day if under the threshold
    let status = record.status;
    if (
      status === 'present' ||
      status === 'late'
    ) {
      if (durationSeconds < this.HALF_DAY_THRESHOLD_SECONDS) {
        status = 'half-day';
      }
    }

    record.clockOutAt = clockOutAt;
    record.durationSeconds = durationSeconds;
    record.status = status;
    if (note) record.note = note;
    await record.save();

    this.logger.log(
      `Clock-out: session=${sessionId} duration=${durationSeconds}s status=${status}`,
    );
    return record;
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Queries
  // ──────────────────────────────────────────────────────────────────────────

  /** Get today's open session for the user (or null if clocked out / not in yet) */
  async getOpenSession(userId: string): Promise<AttendanceLogDocument | null> {
    const date = this.toDateString(new Date());
    return this.attendanceModel
      .findOne({ userId: new Types.ObjectId(userId), date, clockOutAt: null })
      .lean() as Promise<AttendanceLogDocument | null>;
  }

  /**
   * Get paginated attendance records for a single user.
   * Sorted by date descending (most recent first).
   */
  async findByUser(userId: string, page = 1, limit = 30) {
    const safeLimit = Math.min(limit, 100);
    const skip = (page - 1) * safeLimit;
    const filter = { userId: new Types.ObjectId(userId) };

    const [data, total] = await Promise.all([
      this.attendanceModel
        .find(filter)
        .sort({ date: -1 })
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      this.attendanceModel.countDocuments(filter),
    ]);

    return {
      data,
      meta: { total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) },
    };
  }

  /**
   * Get attendance records for a team within a date range.
   * Used by managers to see who clocked in on a given day.
   */
  async findByTeam(teamId: string, from: string, to: string, page = 1, limit = 50) {
    const safeLimit = Math.min(limit, 200);
    const skip = (page - 1) * safeLimit;

    const filter = {
      teamId: new Types.ObjectId(teamId),
      date: { $gte: from, $lte: to },
    };

    const [data, total] = await Promise.all([
      this.attendanceModel
        .find(filter)
        .populate('userId', 'fullName email avatarUrl')
        .sort({ date: -1, clockInAt: 1 })
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      this.attendanceModel.countDocuments(filter),
    ]);

    return {
      data,
      meta: { total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) },
    };
  }

  /**
   * Company-wide attendance summary for a date range.
   * Returns per-day counts: present, late, absent, wfh.
   */
  async getCompanySummary(companyId: string, from: string, to: string) {
    return this.attendanceModel.aggregate([
      {
        $match: {
          companyId: new Types.ObjectId(companyId),
          date: { $gte: from, $lte: to },
        },
      },
      {
        $group: {
          _id: { date: '$date', status: '$status' },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: '$_id.date',
          statusBreakdown: {
            $push: { status: '$_id.status', count: '$count' },
          },
          totalRecords: { $sum: '$count' },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          date: '$_id',
          totalRecords: 1,
          statusBreakdown: 1,
        },
      },
    ]);
  }

  /**
   * Per-user attendance summary for a company in a date range.
   * Used to generate attendace reports and export to CSV.
   */
  async getUserAttendanceSummary(companyId: string, from: string, to: string) {
    return this.attendanceModel.aggregate([
      {
        $match: {
          companyId: new Types.ObjectId(companyId),
          date: { $gte: from, $lte: to },
        },
      },
      {
        $group: {
          _id: '$userId',
          totalDays: { $sum: 1 },
          presentDays: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] },
          },
          lateDays: {
            $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] },
          },
          halfDays: {
            $sum: { $cond: [{ $eq: ['$status', 'half-day'] }, 1, 0] },
          },
          wfhDays: {
            $sum: { $cond: [{ $eq: ['$status', 'wfh'] }, 1, 0] },
          },
          onLeaveDays: {
            $sum: { $cond: [{ $eq: ['$status', 'on-leave'] }, 1, 0] },
          },
          totalDurationSeconds: { $sum: '$durationSeconds' },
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
          avatarUrl: '$user.avatarUrl',
          totalDays: 1,
          presentDays: 1,
          lateDays: 1,
          halfDays: 1,
          wfhDays: 1,
          onLeaveDays: 1,
          absentDays: {
            $subtract: ['$totalDays', { $add: ['$presentDays', '$lateDays', '$halfDays', '$wfhDays', '$onLeaveDays'] }],
          },
          totalDurationSeconds: 1,
          avgDailySeconds: {
            $cond: [
              { $gt: ['$totalDays', 0] },
              { $divide: ['$totalDurationSeconds', '$totalDays'] },
              0,
            ],
          },
        },
      },
      { $sort: { presentDays: -1 } },
    ]);
  }

  /**
   * Admin: manually update attendance status (e.g., mark as on-leave or wfh).
   */
  async updateStatus(
    sessionId: string,
    status: AttendanceStatus,
    note?: string,
  ): Promise<AttendanceLogDocument> {
    const record = await this.attendanceModel
      .findByIdAndUpdate(
        sessionId,
        { $set: { status, ...(note ? { note } : {}) } },
        { new: true },
      )
      .lean();

    if (!record) {
      throw new NotFoundException(`Attendance session '${sessionId}' not found.`);
    }

    this.logger.log(`Attendance status updated: session=${sessionId} status=${status}`);
    return record as AttendanceLogDocument;
  }

  // ──────────────────────────────────────────────────────────────────────────
  // HELPERS
  // ──────────────────────────────────────────────────────────────────────────

  /** Format a Date object as YYYY-MM-DD (UTC) */
  private toDateString(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  /**
   * Determine 'present' or 'late' based on clock-in time vs configured start time.
   */
  private determineClockInStatus(clockInAt: Date): 'present' | 'late' {
    const hour = clockInAt.getHours();
    const minutes = clockInAt.getMinutes();
    const totalMinutes = hour * 60 + minutes;
    const lateAfterMinutes =
      this.WORK_START_HOUR * 60 + this.LATE_GRACE_MINUTES;

    return totalMinutes > lateAfterMinutes ? 'late' : 'present';
  }
}
