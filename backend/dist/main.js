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
        .setDescription('# Smart Time & Activity Tracking for Modern Teams\n\n' +
        '## 🚀 Quick Start Guide\n\n' +
        '### Step 1: Register or Login\n' +
        '1. Use **POST /api/v1/auth/register** to create a new account\n' +
        '2. Or use **POST /api/v1/auth/login** with existing credentials\n' +
        '3. Copy the `accessToken` from the response\n\n' +
        '### Step 2: Authorize in Swagger\n' +
        '1. Click the **🔓 Authorize** button at the top\n' +
        '2. Enter: `Bearer <your_access_token>`\n' +
        '3. Click **Authorize** then **Close**\n\n' +
        '### Step 3: Test Protected Endpoints\n' +
        'Now you can test any endpoint that shows a 🔒 lock icon\n\n' +
        '## 🧪 Test Users (run `pnpm seed:users` first)\n' +
        '- **Admin**: admin@test.com / password123\n' +
        '- **Manager**: manager@test.com / password123\n' +
        '- **Employee**: employee@test.com / password123\n\n' +
        '## 📝 API Flow Example\n' +
        '1. Login → Get JWT token\n' +
        '2. Create Company → Get companyId\n' +
        '3. Create Team → Get teamId\n' +
        '4. Create Project → Get projectId\n' +
        '5. Create Task → Get taskId\n' +
        '6. Clock In (Attendance)\n' +
        '7. Start Time Entry\n' +
        '8. Upload Screenshots\n' +
        '9. Log Activity Events\n' +
        '10. Stop Time Entry\n' +
        '11. Clock Out\n' +
        '12. View Reports & Dashboard\n')
        .setVersion('1.0.0')
        .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'JWT')
        .addTag('Auth', '🔐 Registration, login, and authentication')
        .addTag('Users', '👤 User profile management')
        .addTag('Companies', '🏢 Company workspace management')
        .addTag('Teams', '👥 Team management')
        .addTag('Projects', '📁 Project management')
        .addTag('Tasks', '✅ Task management')
        .addTag('Time Entries', '⏱️ Time tracking (start/stop timer)')
        .addTag('Screenshots', '📸 Desktop screenshot ingestion and retrieval')
        .addTag('Activity', '🖱️ Desktop activity event tracking (keyboard/mouse/idle/app/web)')
        .addTag('Reports', '📊 Aggregated analytics and report pipelines')
        .addTag('Dashboard', '📈 Dashboard summary data')
        .addTag('Attendance', '🕐 Employee attendance tracking (clock-in / clock-out)')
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