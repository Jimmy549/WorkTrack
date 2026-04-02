import { TasksService } from './tasks.service';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import type { TaskStatus, TaskPriority } from './schemas/task.schema';
declare class CreateTaskDto {
    projectId: string;
    title: string;
    description?: string;
    priority?: TaskPriority;
    assigneeUserId?: string;
    estimatedHours?: number;
    dueDate?: Date;
}
declare class UpdateTaskDto {
    title?: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assigneeUserId?: string;
    estimatedHours?: number;
    dueDate?: Date;
}
export declare class TasksController {
    private readonly tasksService;
    constructor(tasksService: TasksService);
    create(dto: CreateTaskDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/task.schema").TaskDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/task.schema").Task & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findByProject(projectId: string, status: TaskStatus | undefined, page: number, limit: number): Promise<{
        data: (import("./schemas/task.schema").Task & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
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
    myTasks(user: JwtPayload, page: number, limit: number): Promise<{
        data: (import("./schemas/task.schema").Task & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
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
    findOne(id: string): Promise<import("./schemas/task.schema").TaskDocument>;
    update(id: string, dto: UpdateTaskDto): Promise<import("./schemas/task.schema").Task & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
export {};
