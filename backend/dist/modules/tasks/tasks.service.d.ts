type TaskStatus = 'todo' | 'in-progress' | 'done';
type Task = {
    id: string;
    projectId: string;
    title: string;
    status: TaskStatus;
    assigneeUserId?: string;
    createdAt: string;
};
export declare class TasksService {
    private readonly tasks;
    create(projectId: string, title: string, assigneeUserId?: string): Task;
    findAll(): Task[];
}
export {};
