type Project = {
    id: string;
    companyId: string;
    name: string;
    description?: string;
    createdAt: string;
};
export declare class ProjectsService {
    private readonly projects;
    create(companyId: string, name: string, description?: string): Project;
    findAll(): Project[];
}
export {};
