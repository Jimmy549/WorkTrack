import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { TimeEntry, TimeEntrySchema } from '../time-entries/schemas/time-entry.schema';
import { ActivityLog, ActivityLogSchema } from '../activity/schemas/activity-log.schema';

/**
 * ReportsModule
 * ─────────────
 * Aggregation-only module — all data is read from existing collections.
 * Uses both TimeEntry and ActivityLog models for cross-collection pipelines.
 */
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TimeEntry.name, schema: TimeEntrySchema },
      { name: ActivityLog.name, schema: ActivityLogSchema },
    ]),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}
