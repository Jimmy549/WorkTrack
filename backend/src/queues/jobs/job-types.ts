/**
 * job-types.ts
 * ─────────────
 * Centralised type definitions for all Bull job payloads.
 * Import these when enqueuing or processing jobs to get full type safety.
 */

// ── Queue Names ────────────────────────────────────────────────────────────
export const QUEUE_NAMES = {
  SCREENSHOTS: 'screenshots',
  REPORTS: 'reports',
  NOTIFICATIONS: 'notifications',
} as const;

// ── Job Names ──────────────────────────────────────────────────────────────
export const JOB_NAMES = {
  SCREENSHOT_CAPTURE: 'capture',
  SCREENSHOT_BULK_CAPTURE: 'bulk-capture',
  REPORT_GENERATE: 'generate',
  NOTIFICATION_SEND: 'send',
} as const;

// ── Job Payload Types ──────────────────────────────────────────────────────

/** Payload for a single screenshot capture job */
export interface ScreenshotCapturePayload {
  userId: string;
  base64Image: string;
  activeApp?: string;
  capturedAt?: string; // ISO string
  activityPercent?: number;
}

/** Payload for bulk screenshot capture job */
export interface ScreenshotBulkCapturePayload {
  userId: string;
  screenshots: Array<{
    base64Image: string;
    activeApp?: string;
    capturedAt?: string;
    activityPercent?: number;
  }>;
}

/** Payload for report generation job */
export interface ReportGeneratePayload {
  reportType: 'user-time' | 'project-time' | 'productivity' | 'leaderboard' | 'attendance';
  companyId: string;
  requestedByUserId: string;
  from: string; // ISO date string
  to: string;   // ISO date string
  format?: 'json' | 'csv';
}

/** Payload for notification job */
export interface NotificationSendPayload {
  userId: string;
  type: 'timer-reminder' | 'screenshot-alert' | 'attendance-alert' | 'report-ready';
  message: string;
  metadata?: Record<string, unknown>;
}

// ── Default Job Options ─────────────────────────────────────────────────────
export const DEFAULT_JOB_OPTIONS = {
  screenshot: {
    attempts: 3,
    backoff: { type: 'exponential' as const, delay: 2000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
  report: {
    attempts: 2,
    backoff: { type: 'fixed' as const, delay: 5000 },
    removeOnComplete: 20,
    removeOnFail: 10,
  },
  notification: {
    attempts: 3,
    backoff: { type: 'exponential' as const, delay: 1000 },
    removeOnComplete: 50,
    removeOnFail: 20,
  },
} as const;
