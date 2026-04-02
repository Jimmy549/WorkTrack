import { Model, Types } from 'mongoose';
import { TimeEntry, TimeEntryDocument } from './schemas/time-entry.schema';
export declare class TimeEntriesService {
    private readonly timeEntryModel;
    private readonly logger;
    constructor(timeEntryModel: Model<TimeEntryDocument>);
    start(userId: string, taskId: string, projectId: string, note?: string): Promise<TimeEntryDocument>;
    stop(entryId: string, userId: string): Promise<TimeEntryDocument>;
    addManual(dto: {
        userId: string;
        taskId: string;
        projectId: string;
        startedAt: Date;
        stoppedAt: Date;
        note?: string;
    }): Promise<TimeEntryDocument>;
    findByUser(userId: string, page?: number, limit?: number, from?: Date, to?: Date): Promise<{
        data: (TimeEntry & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getRunning(userId: string): Promise<(TimeEntry & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }) | null>;
    remove(entryId: string, userId: string, isAdmin: boolean): Promise<{
        message: string;
    }>;
}
