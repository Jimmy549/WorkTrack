import { TeamsService } from './teams.service';
declare class CreateTeamDto {
    companyId: string;
    name: string;
    memberUserIds: string[];
}
export declare class TeamsController {
    private readonly teamsService;
    constructor(teamsService: TeamsService);
    create(dto: CreateTeamDto): {
        id: string;
        companyId: string;
        name: string;
        memberUserIds: string[];
        createdAt: string;
    };
    list(): {
        id: string;
        companyId: string;
        name: string;
        memberUserIds: string[];
        createdAt: string;
    }[];
}
export {};
