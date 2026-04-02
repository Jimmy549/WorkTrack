import { ProjectsService } from './projects.service';
declare class CreateProjectDto {
    companyId: string;
    name: string;
    description?: string;
}
export declare class ProjectsController {
    private readonly projectsService;
    constructor(projectsService: ProjectsService);
    create(dto: CreateProjectDto): {
        id: string;
        companyId: string;
        name: string;
        description?: string;
        createdAt: string;
    };
    list(): {
        id: string;
        companyId: string;
        name: string;
        description?: string;
        createdAt: string;
    }[];
}
export {};
