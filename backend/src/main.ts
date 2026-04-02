import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/**
 * bootstrap()
 * ───────────
 * Application entry point.
 *
 * Setup order:
 *  1. Create NestJS app
 *  2. Global URL prefix (/api) + URI versioning (/v1)
 *  3. CORS (origins from CORS_ORIGIN env var)
 *  4. Global ValidationPipe (class-validator + class-transformer)
 *  5. Swagger documentation (/docs)
 *  6. Start listening on PORT (default 4000)
 *
 * The global AllExceptionsFilter is registered via APP_FILTER token
 * in AppModule so it has access to the DI container.
 */
async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // ── Global URL prefix ────────────────────────────────────────────────────
  app.setGlobalPrefix('api');

  // ── URI versioning: /api/v1/... ──────────────────────────────────────────
  app.enableVersioning({ type: VersioningType.URI });

  // ── CORS ─────────────────────────────────────────────────────────────────
  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // ── Global ValidationPipe ────────────────────────────────────────────────
  // whitelist: strip unknown properties from request bodies
  // transform: auto-cast strings to numbers/dates based on DTO types
  // forbidNonWhitelisted: throw 400 for unexpected properties
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // ── Swagger / OpenAPI docs ───────────────────────────────────────────────
  const swaggerConfig = new DocumentBuilder()
    .setTitle('WorkTrackPro API')
    .setDescription(
      'Smart Time & Activity Tracking for Modern Teams.\n\n' +
      'All protected endpoints require a Bearer JWT token.\n' +
      'Obtain one via POST /api/v1/auth/login.',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'JWT',
    )
    .addTag('Auth', 'Registration and login')
    .addTag('Users', 'User profile management')
    .addTag('Companies', 'Company workspace management')
    .addTag('Teams', 'Team management')
    .addTag('Projects', 'Project management')
    .addTag('Tasks', 'Task management')
    .addTag('Time Entries', 'Time tracking (clock-in / clock-out)')
    .addTag('Screenshots', 'Desktop screenshot ingestion and retrieval')
    .addTag('Activity', 'Desktop activity event ingestion (keyboard/mouse/idle/app/web)')
    .addTag('Reports', 'Aggregated analytics and report pipelines')
    .addTag('Dashboard', 'Dashboard summary data')
    .addTag('Attendance', 'Employee attendance tracking (clock-in / clock-out)')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true, // keep JWT token across page reloads
    },
  });

  // ── Start server ─────────────────────────────────────────────────────────
  const port = process.env.PORT ?? 4000;
  await app.listen(port);
  logger.log(`🚀 WorkTrackPro API is running on http://localhost:${port}/api/v1`);
  logger.log(`📚 Swagger docs available at http://localhost:${port}/docs`);
}

void bootstrap();
