import { ReportsService } from './reports.service';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    getUserTime(user: JwtPayload, from: string, to: string, userId?: string): Promise<any[]>;
    getProjectTime(companyId: string, from: string, to: string): Promise<any[]>;
    getProductivity(companyId: string, from: string, to: string): Promise<any[]>;
    getLeaderboard(companyId: string, from: string, to: string): Promise<any[]>;
    getDailyBreakdown(companyId: string, from: string, to: string): Promise<any[]>;
    getTaskTime(projectId: string, from: string, to: string): Promise<any[]>;
}
