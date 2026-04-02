import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * AllExceptionsFilter
 * ────────────────────
 * Global exception filter that catches EVERY unhandled exception
 * and returns a consistent JSON error response shape:
 *
 * {
 *   statusCode : number,
 *   path       : string,    ← request URL
 *   method     : string,    ← HTTP verb
 *   timestamp  : string,    ← ISO-8601
 *   message    : string | string[]
 * }
 *
 * HttpExceptions are forwarded with their own status code.
 * Unexpected (non-HTTP) errors are masked as 500 Internal Server Error
 * to avoid leaking implementation details to the client.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Determine HTTP status code
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    // Extract a human-readable message
    let message: string | string[] = 'Internal server error';
    if (exception instanceof HttpException) {
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        // NestJS validation pipe returns { message: string[] }
        const body = res as Record<string, unknown>;
        message = (body.message as string | string[]) ?? exception.message;
      }
    } else if (exception instanceof Error) {
      // Log full stack for unexpected errors, but hide from client
      this.logger.error(exception.message, exception.stack);
    }

    // Always log at appropriate level
    if (status >= 500) {
      this.logger.error(
        `[${request.method}] ${request.url} → ${status}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    } else {
      this.logger.warn(
        `[${request.method}] ${request.url} → ${status} | ${JSON.stringify(message)}`,
      );
    }

    response.status(status).json({
      statusCode: status,
      path: request.url,
      method: request.method,
      timestamp: new Date().toISOString(),
      message,
    });
  }
}
