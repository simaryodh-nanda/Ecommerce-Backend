import { z } from 'zod';

const schema = z
  .object({
    // NODE_ENV stays "production" for both staging and production; APP_ENV tells them apart.
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    APP_URL: z.string().optional(),
    CORS_ORIGINS: z.string().default('http://localhost:3001,http://localhost:3002'),

    MONGODB_URI: z.string().optional(),

    JWT_ACCESS_SECRET: z.string().optional(),
    JWT_REFRESH_SECRET: z.string().optional(),
    JWT_ACCESS_EXPIRES: z.string().default('10m'),
    JWT_REFRESH_EXPIRES: z.string().default('7d'),

    SMS_PROVIDER: z.enum(['mock', 'msg91', 'twilio']).default('mock'),
    MSG91_AUTH_KEY: z.string().optional(),
    MSG91_TEMPLATE_ID: z.string().optional(),
    TWILIO_ACCOUNT_SID: z.string().optional(),
    TWILIO_AUTH_TOKEN: z.string().optional(),
    TWILIO_PHONE_NUMBER: z.string().optional(),

    EMAIL_PROVIDER: z.string().default('resend'),
    RESEND_API_KEY: z.string().optional(),
    REDIS_URL: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: [path], message });

    // The mock SMS provider must never run outside local development.
    if (env.APP_ENV !== 'development' && env.SMS_PROVIDER === 'mock') {
      issue('SMS_PROVIDER', 'mock SMS provider is only allowed when APP_ENV=development');
    }

    // Staging and production must be fully configured; development may be partial.
    if (env.APP_ENV !== 'development') {
      const required = ['MONGODB_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'APP_URL'] as const;
      for (const key of required) {
        if (!env[key]) issue(key, `${key} is required when APP_ENV=${env.APP_ENV}`);
      }
      if (env.NODE_ENV !== 'production') {
        issue('NODE_ENV', 'NODE_ENV must be "production" for staging and production');
      }
    }
  });

export type Env = z.infer<typeof schema>;

/** Used by ConfigModule: fails fast at boot with a readable list of problems. */
export function validateEnv(raw: Record<string, unknown>): Env {
  const result = schema.safeParse(raw);
  if (!result.success) {
    const lines = result.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
    throw new Error(`Invalid environment configuration:\n${lines.join('\n')}`);
  }
  return result.data;
}
