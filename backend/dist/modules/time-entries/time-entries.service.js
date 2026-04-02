"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TimeEntriesService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
let TimeEntriesService = class TimeEntriesService {
    entries = [];
    start(userId, taskId) {
        const entry = {
            id: (0, crypto_1.randomUUID)(),
            userId,
            taskId,
            startedAt: new Date().toISOString(),
            durationSeconds: 0,
        };
        this.entries.push(entry);
        return entry;
    }
    stop(id) {
        const entry = this.entries.find((e) => e.id === id);
        if (!entry || entry.stoppedAt) {
            return null;
        }
        entry.stoppedAt = new Date().toISOString();
        entry.durationSeconds = Math.max(0, Math.floor((new Date(entry.stoppedAt).getTime() -
            new Date(entry.startedAt).getTime()) /
            1000));
        return entry;
    }
    findAll() {
        return this.entries;
    }
};
exports.TimeEntriesService = TimeEntriesService;
exports.TimeEntriesService = TimeEntriesService = __decorate([
    (0, common_1.Injectable)()
], TimeEntriesService);
//# sourceMappingURL=time-entries.service.js.map