type Team = {
    id: string;
    companyId: string;
    name: string;
    memberUserIds: string[];
    createdAt: string;
};
export declare class TeamsService {
    private readonly teams;
    create(companyId: string, name: string, memberUserIds: string[]): Team;
    findAll(): Team[];
}
export {};
