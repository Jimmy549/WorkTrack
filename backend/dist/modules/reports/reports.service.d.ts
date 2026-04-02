import { Model } from 'mongoose';
import { TimeEntryDocument } from '../time-entries/schemas/time-entry.schema';
import { ActivityLogDocument } from '../activity/schemas/activity-log.schema';
export declare class ReportsService {
    private readonly timeEntryModel;
    private readonly activityLogModel;
    private readonly logger;
    constructor(timeEntryModel: Model<TimeEntryDocument>, activityLogModel: Model<ActivityLogDocument>);
    getUserTimeReport(userId: string, from: Date, to: Date): Promise<any[]>;
    getProjectTimeReport(companyId: string, from: Date, to: Date): Promise<any[]>;
    getProductivityReport(companyId: string, from: Date, to: Date): Promise<any[]>;
    getTeamLeaderboard(companyId: string, from: Date, to: Date): Promise<any[]>;
    getCompanyDailyBreakdown(companyId: string, from: Date, to: Date): Promise<any[]>;
    getTaskTimeReport(projectId: string, from: Date, to: Date): Promise<any[]>;
}
