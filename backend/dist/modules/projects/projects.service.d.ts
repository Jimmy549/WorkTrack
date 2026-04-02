import { Model, Types } from 'mongoose';
import { Project, ProjectDocument, ProjectStatus } from './schemas/project.schema';
export declare class ProjectsService {
    private readonly projectModel;
    private readonly logger;
    constructor(projectModel: Model<ProjectDocument>);
    create(dto: {
        companyId: string;
        name: string;
        description?: string;
        color?: string;
        budgetHours?: number;
        deadline?: Date;
    }): Promise<import("mongoose").Document<unknown, {}, ProjectDocument, {}, import("mongoose").DefaultSchemaOptions> & Project & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findByCompany(companyId: string, page?: number, limit?: number, status?: ProjectStatus): Promise<{
        data: (Project & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: Types.ObjectId;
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
    findById(id: string): Promise<ProjectDocument>;
    update(id: string, updates: Partial<{
        name: string;
        description: string;
        status: ProjectStatus;
        color: string;
        budgetHours: number;
        deadline: Date;
    }>): Promise<Project & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
    archive(id: string): Promise<Project & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
}
