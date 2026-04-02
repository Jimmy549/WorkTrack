/**
 * env.validation.ts
 * ─────────────────
 * Validates required environment variables at application startup.
 * Uses plain TypeScript + @nestjs/config's validate option.
 *
 * If any required variable is missing or invalid, the app will
 * throw on bootstrap — preventing silent misconfiguration in production.
 */

export function validateEnvironment(config: Record<string, unknown>): Record<string, unknown> {
  const errors: string[] = [];

  // ── Required in Production ──────────────────────────────────────────────
  const isProduction = config['NODE_ENV'] === 'production';

  if (isProduction) {
    if (!config['MONGODB_URI']) {
      errors.push('MONGODB_URI is required in production');
    }
    if (!config['JWT_SECRET'] || (config['JWT_SECRET'] as string).length < 32) {
      errors.push('JWT_SECRET must be at least 32 characters in production');
    }
    if (!config['CLOUDINARY_CLOUD_NAME']) {
      errors.push('CLOUDINARY_CLOUD_NAME is required in production');
    }
    if (!config['CLOUDINARY_API_KEY']) {
      errors.push('CLOUDINARY_API_KEY is required in production');
    }
    if (!config['CLOUDINARY_API_SECRET']) {
      errors.push('CLOUDINARY_API_SECRET is required in production');
    }
  }

  // ── Type validation ──────────────────────────────────────────────────────
  const port = Number(config['PORT'] ?? 4000);
  if (isNaN(port) || port < 1 || port > 65535) {
    errors.push(`PORT must be a number between 1 and 65535 (got: ${config['PORT']})`);
  }

  const redisPort = Number(config['REDIS_PORT'] ?? 6379);
  if (isNaN(redisPort) || redisPort < 1 || redisPort > 65535) {
    errors.push(`REDIS_PORT must be a number between 1 and 65535 (got: ${config['REDIS_PORT']})`);
  }

  if (errors.length > 0) {
    throw new Error(
      `\n\n❌ Environment validation failed:\n${errors.map((e) => `  - ${e}`).join('\n')}\n\n` +
        `Please check your .env file. See .env.example for reference.\n`,
    );
  }

  return {
    ...config,
    PORT: port,
    REDIS_PORT: redisPort,
  };
}
