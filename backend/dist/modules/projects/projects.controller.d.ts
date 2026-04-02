import { ProjectsService } from './projects.service';
import type { ProjectStatus } from './schemas/project.schema';
declare class CreateProjectDto {
    companyId: string;
    name: string;
    description?: string;
    color?: string;
    budgetHours?: number;
    deadline?: Date;
}
declare class UpdateProjectDto {
    name?: string;
    description?: string;
    status?: ProjectStatus;
    color?: string;
    budgetHours?: number;
    deadline?: Date;
}
export declare class ProjectsController {
    private readonly projectsService;
    constructor(projectsService: ProjectsService);
    create(dto: CreateProjectDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/project.schema").ProjectDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/project.schema").Project & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(companyId: string, status: ProjectStatus | undefined, page: number, limit: number): Promise<{
        data: (import("./schemas/project.schema").Project & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<import("./schemas/project.schema").ProjectDocument>;
    update(id: string, dto: UpdateProjectDto): Promise<import("./schemas/project.schema").Project & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    archive(id: string): Promise<import("./schemas/project.schema").Project & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
}
export {};
