import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    overview(): {
        activeUsers: number;
        runningTimers: number;
        totalTrackedTodaySeconds: number;
        attendanceRate: number;
    };
}
