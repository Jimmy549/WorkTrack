import type { Queue } from 'bull';
export declare class QueueService {
    private readonly screenshotsQueue;
    constructor(screenshotsQueue: Queue);
    enqueueScreenshotCapture(userId: string): Promise<import("bull").Job<any>>;
}
