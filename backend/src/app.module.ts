import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bull';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { APP_FILTER } from '@nestjs/core';

import { AppController } from './app.controller';
import { AppService } from './app.service';

// ── Config ─────────────────────────────────────────────────────────────────────────────
import configuration from './config/configuration';
import { validateEnvironment } from './config/env.validation';

// ── Feature Modules ───────────────────────────────────────────────────────────────────
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { CompaniesModule } from './modules/companies/companies.module';
import { TeamsModule } from './modules/teams/teams.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { TimeEntriesModule } from './modules/time-entries/time-entries.module';
import { ScreenshotsModule } from './modules/screenshots/screenshots.module';
import { ActivityModule } from './modules/activity/activity.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { ReportsModule } from './modules/reports/reports.module';
import { AttendanceModule } from './modules/attendance/attendance.module';
import { RealtimeModule } from './realtime/realtime.module';
import { QueuesModule } from './queues/queues.module';

// ── Global Filters ───────────────────────────────────────────────────────────────────
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
@Module({
  imports: [
    // ── Core config (global) + validation ──────────────────────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate: validateEnvironment,
    }),
    
    // ── Event bus ───────────────────────────────────────────────────────
    EventEmitterModule.forRoot(),
    
    // ── MongoDB connection ───────────────────────────────────────────────
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        /**
         * MongoDB URI is loaded from the MONGODB_URI environment variable.
         * Set it in .env (see .env.example). Leave blank to use local dev DB.
         */
        uri:
          config.get<string>('MONGODB_URI') ??
          'mongodb://127.0.0.1:27017/worktrackpro',
        /**
         * Mongoose connection options:
         *  - maxPoolSize: max simultaneous connections in the pool
         *  - serverSelectionTimeoutMS: fail fast if MongoDB is unreachable
        */
       maxPoolSize: 10,
       serverSelectionTimeoutMS: 5000,
      }),
    }),

    // ── Bull + Redis (job queues) ────────────────────────────────────────
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get<string>('REDIS_HOST') ?? '127.0.0.1',
          port: Number(config.get<string>('REDIS_PORT') ?? 6379),
          password: config.get<string>('REDIS_PASSWORD') || undefined,
        },
      }),
    }),

    // ── Feature modules ───────────────────────────────────────────────────────────────────────
    AuthModule,
    UsersModule,
    CompaniesModule,
    TeamsModule,
    ProjectsModule,
    TasksModule,
    TimeEntriesModule,
    ScreenshotsModule,
    ActivityModule,
    DashboardModule,
    ReportsModule,
    AttendanceModule,
    RealtimeModule,
    QueuesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // ── Register the global exception filter via DI so it can inject services ──
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AppModule {}
