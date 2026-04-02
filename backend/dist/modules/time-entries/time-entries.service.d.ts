type TimeEntry = {
    id: string;
    userId: string;
    taskId: string;
    startedAt: string;
    stoppedAt?: string;
    durationSeconds: number;
};
export declare class TimeEntriesService {
    private readonly entries;
    start(userId: string, taskId: string): TimeEntry;
    stop(id: string): TimeEntry | null;
    findAll(): TimeEntry[];
}
export {};
