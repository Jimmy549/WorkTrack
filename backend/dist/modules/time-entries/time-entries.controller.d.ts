import { TimeEntriesService } from './time-entries.service';
declare class StartTimeEntryDto {
    userId: string;
    taskId: string;
}
export declare class TimeEntriesController {
    private readonly timeEntriesService;
    constructor(timeEntriesService: TimeEntriesService);
    start(dto: StartTimeEntryDto): {
        id: string;
        userId: string;
        taskId: string;
        startedAt: string;
        stoppedAt?: string;
        durationSeconds: number;
    };
    stop(id: string): {
        id: string;
        userId: string;
        taskId: string;
        startedAt: string;
        stoppedAt?: string;
        durationSeconds: number;
    };
    list(): {
        id: string;
        userId: string;
        taskId: string;
        startedAt: string;
        stoppedAt?: string;
        durationSeconds: number;
    }[];
}
export {};
