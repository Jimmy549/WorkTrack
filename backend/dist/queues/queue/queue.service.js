"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var QueueService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueueService = void 0;
const common_1 = require("@nestjs/common");
const bull_1 = require("@nestjs/bull");
let QueueService = QueueService_1 = class QueueService {
    screenshotsQueue;
    logger = new common_1.Logger(QueueService_1.name);
    constructor(screenshotsQueue) {
        this.screenshotsQueue = screenshotsQueue;
    }
    async enqueueScreenshotCapture(payload) {
        const job = await this.screenshotsQueue.add('capture', payload, {
            attempts: 3,
            backoff: { type: 'exponential', delay: 2000 },
            removeOnComplete: 100,
            removeOnFail: 50,
        });
        this.logger.debug(`Screenshot capture job enqueued: #${job.id} user=${payload.userId}`);
        return job;
    }
    async enqueueBulkCapture(userId, screenshots) {
        const job = await this.screenshotsQueue.add('bulk-capture', { userId, screenshots }, {
            attempts: 2,
            backoff: { type: 'fixed', delay: 5000 },
            removeOnComplete: 50,
            removeOnFail: 20,
        });
        this.logger.debug(`Bulk capture job enqueued: #${job.id} user=${userId} count=${screenshots.length}`);
        return job;
    }
};
exports.QueueService = QueueService;
exports.QueueService = QueueService = QueueService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, bull_1.InjectQueue)('screenshots')),
    __metadata("design:paramtypes", [Object])
], QueueService);
//# sourceMappingURL=queue.service.js.map