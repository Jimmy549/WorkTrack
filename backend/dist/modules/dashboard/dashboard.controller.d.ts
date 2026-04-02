import { DashboardService } from './dashboard.service';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    companyOverview(companyId: string): Promise<{
        activeUsers: number;
        runningTimers: number;
        totalTrackedTodaySeconds: any;
        totalMembersCount: number;
    }>;
    myOverview(user: JwtPayload): Promise<{
        trackedTodaySeconds: any;
        runningTimer: (import("../time-entries/schemas/time-entry.schema").TimeEntry & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        }) | null;
    }>;
}
