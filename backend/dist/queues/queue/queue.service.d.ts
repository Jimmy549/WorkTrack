import type { Queue } from 'bull';
export declare class QueueService {
    private readonly screenshotsQueue;
    private readonly logger;
    constructor(screenshotsQueue: Queue);
    enqueueScreenshotCapture(payload: {
        userId: string;
        base64Image: string;
        activeApp?: string;
        capturedAt?: string;
        activityPercent?: number;
    }): Promise<import("bull").Job<any>>;
    enqueueBulkCapture(userId: string, screenshots: Array<{
        base64Image: string;
        activeApp?: string;
        capturedAt?: string;
        activityPercent?: number;
    }>): Promise<import("bull").Job<any>>;
}
