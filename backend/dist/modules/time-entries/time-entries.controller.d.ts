import { TimeEntriesService } from './time-entries.service';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
declare class StartTimerDto {
    taskId: string;
    projectId: string;
    note?: string;
}
declare class ManualEntryDto {
    taskId: string;
    projectId: string;
    startedAt: Date;
    stoppedAt: Date;
    note?: string;
}
export declare class TimeEntriesController {
    private readonly timeEntriesService;
    constructor(timeEntriesService: TimeEntriesService);
    start(dto: StartTimerDto, user: JwtPayload): Promise<import("./schemas/time-entry.schema").TimeEntryDocument>;
    stop(id: string, user: JwtPayload): Promise<import("./schemas/time-entry.schema").TimeEntryDocument>;
    addManual(dto: ManualEntryDto, user: JwtPayload): Promise<import("./schemas/time-entry.schema").TimeEntryDocument>;
    getRunning(user: JwtPayload): Promise<(import("./schemas/time-entry.schema").TimeEntry & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | null>;
    findAll(user: JwtPayload, page: number, limit: number, from?: string, to?: string): Promise<{
        data: (import("./schemas/time-entry.schema").TimeEntry & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: import("mongoose").Types.ObjectId;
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
    remove(id: string, user: JwtPayload): Promise<{
        message: string;
    }>;
}
export {};
