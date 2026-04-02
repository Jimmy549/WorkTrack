import { Model, Types } from 'mongoose';
import { TimeEntry, TimeEntryDocument } from '../time-entries/schemas/time-entry.schema';
import { UserDocument } from '../users/schemas/user.schema';
export declare class DashboardService {
    private readonly timeEntryModel;
    private readonly userModel;
    private readonly logger;
    constructor(timeEntryModel: Model<TimeEntryDocument>, userModel: Model<UserDocument>);
    getCompanyOverview(companyId: string): Promise<{
        activeUsers: number;
        runningTimers: number;
        totalTrackedTodaySeconds: any;
        totalMembersCount: number;
    }>;
    getMyOverview(userId: string): Promise<{
        trackedTodaySeconds: any;
        runningTimer: (TimeEntry & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        }) | null;
    }>;
}
