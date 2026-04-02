import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AttendanceLog, AttendanceLogSchema } from './schemas/attendance-log.schema';
import { AttendanceService } from './attendance.service';
import { AttendanceController } from './attendance.controller';

/**
 * AttendanceModule
 * ─────────────────
 * Handles employee clock-in / clock-out and attendance reporting.
 *
 * Exports AttendanceService so other modules (e.g. Dashboard)
 * can query attendance data without importing this module again.
 */
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AttendanceLog.name, schema: AttendanceLogSchema },
    ]),
  ],
  controllers: [AttendanceController],
  providers: [AttendanceService],
  exports: [AttendanceService],
})
export class AttendanceModule {}
