import { Model, Types } from 'mongoose';
import { Task, TaskDocument, TaskStatus, TaskPriority } from './schemas/task.schema';
export declare class TasksService {
    private readonly taskModel;
    private readonly logger;
    constructor(taskModel: Model<TaskDocument>);
    create(dto: {
        projectId: string;
        title: string;
        description?: string;
        priority?: TaskPriority;
        assigneeUserId?: string;
        estimatedHours?: number;
        dueDate?: Date;
    }): Promise<import("mongoose").Document<unknown, {}, TaskDocument, {}, import("mongoose").DefaultSchemaOptions> & Task & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findByProject(projectId: string, page?: number, limit?: number, status?: TaskStatus): Promise<{
        data: (Task & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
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
    findByAssignee(userId: string, page?: number, limit?: number): Promise<{
        data: (Task & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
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
    findById(id: string): Promise<TaskDocument>;
    update(id: string, updates: Partial<{
        title: string;
        description: string;
        status: TaskStatus;
        priority: TaskPriority;
        assigneeUserId: string;
        estimatedHours: number;
        dueDate: Date;
    }>): Promise<Task & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
