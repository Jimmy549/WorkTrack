export declare class DashboardService {
    getOverview(): {
        activeUsers: number;
        runningTimers: number;
        totalTrackedTodaySeconds: number;
        attendanceRate: number;
    };
}
