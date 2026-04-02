import { TasksService } from './tasks.service';
declare class CreateTaskDto {
    projectId: string;
    title: string;
    assigneeUserId?: string;
}
export declare class TasksController {
    private readonly tasksService;
    constructor(tasksService: TasksService);
    create(dto: CreateTaskDto): {
        id: string;
        projectId: string;
        title: string;
        status: "todo" | "in-progress" | "done";
        assigneeUserId?: string;
        createdAt: string;
    };
    list(): {
        id: string;
        projectId: string;
        title: string;
        status: "todo" | "in-progress" | "done";
        assigneeUserId?: string;
        createdAt: string;
    }[];
}
export {};
