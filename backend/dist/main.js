"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
async function bootstrap() {
    const logger = new common_1.Logger('Bootstrap');
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: common_1.VersioningType.URI });
    app.enableCors({
        origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:3000'],
        credentials: true,
        methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
        transformOptions: { enableImplicitConversion: true },
    }));
    const swaggerConfig = new swagger_1.DocumentBuilder()
        .setTitle('WorkTrackPro API')
        .setDescription('Smart Time & Activity Tracking for Modern Teams.\n\n' +
        'All protected endpoints require a Bearer JWT token.\n' +
        'Obtain one via POST /api/v1/auth/login.')
        .setVersion('1.0.0')
        .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'JWT')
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
    const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
    swagger_1.SwaggerModule.setup('docs', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
        },
    });
    const port = process.env.PORT ?? 4000;
    await app.listen(port);
    logger.log(`🚀 WorkTrackPro API is running on http://localhost:${port}/api/v1`);
    logger.log(`📚 Swagger docs available at http://localhost:${port}/docs`);
}
void bootstrap();
//# sourceMappingURL=main.js.map