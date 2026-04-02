import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { TimeEntry, TimeEntryDocument } from './schemas/time-entry.schema';

/**
 * TimeEntriesService
 * ──────────────────
 * Manages time tracking sessions (start / stop / manual entry).
 *
 * Key behaviours:
 *  - Only one running timer per user at a time (enforced at service level)
 *  - stoppedAt=null means the timer is still running
 *  - durationSeconds is computed and stored when the timer stops
 *  - All queries are scoped to the requesting user unless the caller is admin
 */
@Injectable()
export class TimeEntriesService {
  private readonly logger = new Logger(TimeEntriesService.name);

  constructor(
    @InjectModel(TimeEntry.name)
    private readonly timeEntryModel: Model<TimeEntryDocument>,
  ) {}

  // ──────────────────────────────────────────────────────────────────────
  // START TIMER (Clock-in)
  // ──────────────────────────────────────────────────────────────────────

  /**
   * Start a new timer for the given user on a task.
   * Throws 400 if the user already has a running timer.
   *
   * @param userId    - Authenticated user's MongoDB _id
   * @param taskId    - Task being worked on
   * @param projectId - Project the task belongs to (de-normalised for aggregation)
   * @param note      - Optional work description
   */
  async start(
    userId: string,
    taskId: string,
    projectId: string,
    note?: string,
  ): Promise<TimeEntryDocument> {
    // Enforce single active timer per user
    const running = await this.timeEntryModel.findOne({
      userId: new Types.ObjectId(userId),
      stoppedAt: null,
    });

    if (running) {
      throw new BadRequestException(
        `You already have an active timer (entry id: ${running._id}). Stop it before starting a new one.`,
      );
    }

    const entry = await this.timeEntryModel.create({
      userId: new Types.ObjectId(userId),
      taskId: new Types.ObjectId(taskId),
      projectId: new Types.ObjectId(projectId),
      startedAt: new Date(),
      note: note ?? '',
      isManual: false,
    });

    this.logger.log(`Timer started: user=${userId} task=${taskId} entry=${entry._id}`);
    return entry;
  }

  // ──────────────────────────────────────────────────────────────────────
  // STOP TIMER (Clock-out)
  // ──────────────────────────────────────────────────────────────────────

  /**
   * Stop the active timer for the given entry id.
   * Computes and persists the duration.
   *
   * @param entryId - Time entry _id to stop
   * @param userId  - Must match the entry's userId (ownership check)
   */
  async stop(entryId: string, userId: string): Promise<TimeEntryDocument> {
    const entry = await this.timeEntryModel.findById(entryId);

    if (!entry) {
      throw new NotFoundException(`Time entry '${entryId}' not found.`);
    }

    // Ownership check: employees can only stop their own timers
    if (entry.userId.toString() !== userId) {
      throw new BadRequestException(
        'You cannot stop a timer that does not belong to you.',
      );
    }

    if (entry.stoppedAt) {
      throw new BadRequestException(
        `Timer for entry '${entryId}' is already stopped.`,
      );
    }

    const stoppedAt = new Date();
    const durationSeconds = Math.max(
      0,
      Math.floor(
        (stoppedAt.getTime() - entry.startedAt.getTime()) / 1000,
      ),
    );

    entry.stoppedAt = stoppedAt;
    entry.durationSeconds = durationSeconds;
    await entry.save();

    this.logger.log(
      `Timer stopped: entry=${entryId} duration=${durationSeconds}s`,
    );
    return entry;
  }

  // ──────────────────────────────────────────────────────────────────────
  // MANUAL ENTRY
  // ──────────────────────────────────────────────────────────────────────

  /**
   * Add a manual time entry (retroactive time logging).
   * startedAt and stoppedAt must both be provided.
   */
  async addManual(dto: {
    userId: string;
    taskId: string;
    projectId: string;
    startedAt: Date;
    stoppedAt: Date;
    note?: string;
  }): Promise<TimeEntryDocument> {
    if (dto.stoppedAt <= dto.startedAt) {
      throw new BadRequestException(
        'stoppedAt must be after startedAt for a manual entry.',
      );
    }

    const durationSeconds = Math.floor(
      (new Date(dto.stoppedAt).getTime() - new Date(dto.startedAt).getTime()) / 1000,
    );

    const entry = await this.timeEntryModel.create({
      userId: new Types.ObjectId(dto.userId),
      taskId: new Types.ObjectId(dto.taskId),
      projectId: new Types.ObjectId(dto.projectId),
      startedAt: dto.startedAt,
      stoppedAt: dto.stoppedAt,
      durationSeconds,
      note: dto.note ?? '',
      isManual: true,
    });

    this.logger.log(`Manual time entry added: user=${dto.userId} entry=${entry._id}`);
    return entry;
  }

  // ──────────────────────────────────────────────────────────────────────
  // QUERIES
  // ──────────────────────────────────────────────────────────────────────

  /**
   * Get all time entries for a user within an optional date range.
   * Returns paginated results sorted by startedAt desc.
   */
  async findByUser(
    userId: string,
    page = 1,
    limit = 20,
    from?: Date,
    to?: Date,
  ) {
    const safeLimit = Math.min(limit, 100);
    const skip = (page - 1) * safeLimit;

    const filter: Record<string, unknown> = {
      userId: new Types.ObjectId(userId),
    };

    if (from || to) {
      filter.startedAt = {};
      if (from) (filter.startedAt as Record<string, Date>).$gte = from;
      if (to) (filter.startedAt as Record<string, Date>).$lte = to;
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

  /**
   * Get the currently running timer for a user (returns null if none active).
   */
  async getRunning(userId: string) {
    return this.timeEntryModel
      .findOne({ userId: new Types.ObjectId(userId), stoppedAt: null })
      .populate('taskId', 'title')
      .populate('projectId', 'name color')
      .lean();
  }

  /**
   * Delete a time entry. Users can delete their own; admins can delete any.
   */
  async remove(entryId: string, userId: string, isAdmin: boolean) {
    const entry = await this.timeEntryModel.findById(entryId);
    if (!entry) throw new NotFoundException(`Time entry '${entryId}' not found.`);

    if (!isAdmin && entry.userId.toString() !== userId) {
      throw new BadRequestException(
        'You cannot delete a time entry that does not belong to you.',
      );
    }

    await entry.deleteOne();
    return { message: 'Time entry deleted successfully.' };
  }
}
