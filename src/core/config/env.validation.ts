import { endpointCacheEnvSchema } from './endpoint-cache.config';
import { Environment } from '@/common/enums';
import { z } from 'zod';

const envSchema = z.object({
  ...endpointCacheEnvSchema.shape,
  NODE_ENV: z.enum(Environment),
  APPLICATION_ROLE: z
    .enum(['standalone', 'api', 'scheduler'])
    .default('standalone'),
  PORT: z.coerce.number().default(3000),
  BASE_URL: z.string().min(1, 'BASE_URL must be a valid URL'),
  SWAGGER_USERNAME: z.string().min(1, 'SWAGGER_USERNAME is required'),
  SWAGGER_PASSWORD: z.string().min(1, 'SWAGGER_PASSWORD is required'),
  ANALYSIS_ADMIN_ENABLED: z.enum(['true', 'false']).optional(),
  ANALYSIS_OWNER_ENABLED: z.enum(['true', 'false']).optional(),
  ANALYSIS_OWNER_PILOT_STORE_IDS: z.string().optional(),
  ANALYSIS_REPORTING_ZONE: z.string().min(1).max(80).optional(),
  HEALTH_MEMORY_HEAP_MB: z.coerce.number().default(400),
  HEALTH_MEMORY_RSS_MB: z.coerce.number().default(450),

  DATABASE_URL: z.url('DATABASE_URL must be a valid URL'),
  BENCHMARK_DATABASE_URL: z.url().optional(),
  REDIS_URL: z.url('REDIS_URL must be a valid URL'),
  BENCHMARK_REDIS_URL: z.url().optional(),
  RESEND_API_KEY: z.string().min(1, 'RESEND_API_KEY is required'),
  TYPESAFE_API_KEY: z.string().min(1, 'TYPESAFE_API_KEY is required'),
  TYPESAFE_DEFAULT_MODEL: z.string().min(1).default('jev-latest'),
  MAIL_FROM: z.email().describe('MAIL_FROM must be a valid email address'),
  TWILIO_ACCOUNT_SID: z.string().min(1).optional(),
  TWILIO_AUTH_TOKEN: z.string().min(1).optional(),
  TWILIO_FROM: z.string().min(1).optional(),
  BETTER_AUTH_SECRET: z.string().min(1, 'BETTER_AUTH_SECRET is required'),
  BETTER_AUTH_URL: z.string().min(1, 'BETTER_AUTH_URL must be a valid URL'),
  AUTH_ERROR_URL: z.url('AUTH_ERROR_URL must be a valid URL').optional(),
  GOOGLE_CLIENT_ID: z.string().min(1, 'GOOGLE_CLIENT_ID is required'),
  GOOGLE_CLIENT_SECRET: z.string().min(1, 'GOOGLE_CLIENT_SECRET is required'),
  GITHUB_CLIENT_ID: z.string().min(1, 'GITHUB_CLIENT_ID is required'),
  GITHUB_CLIENT_SECRET: z.string().min(1, 'GITHUB_CLIENT_SECRET is required'),

  NOTIFICATION_INBOX_ENABLED: z.enum(['true', 'false']).default('true'),
  NOTIFICATION_EMAIL_ENABLED: z.enum(['true', 'false']).default('true'),
  NOTIFICATION_STREAM_ENABLED: z.enum(['true', 'false']).default('true'),
  NOTIFICATION_STREAM_MAX_CONNECTIONS: z.coerce
    .number()
    .int()
    .min(1)
    .default(5),
  NOTIFICATION_STREAM_HEARTBEAT_MS: z.coerce
    .number()
    .int()
    .min(1000)
    .max(40_000)
    .default(25_000),
  TRUSTED_ORIGINS: z.string().optional(),

  AWS_REGION: z.string(),
  AWS_ACCESS_KEY_ID: z.string(),
  AWS_SECRET_ACCESS_KEY: z.string(),
  AWS_S3_BUCKET_NAME: z.string(),
  AWS_ENDPOINT: z.string(),

  STRIPE_SECRET_KEY: z.string().min(1, 'STRIPE_SECRET_KEY is required'),

  STRIPE_WEBHOOK_SECRET: z.string().min(1, 'STRIPE_WEBHOOK_SECRET is required'),
  STRIPE_CONNECT_WEBHOOK_SECRET: z
    .string()
    .min(1, 'STRIPE_CONNECT_WEBHOOK_SECRET is required'),
  STRIPE_CONNECT_SANDBOX_MODE: z
    .enum(['true', 'false'])
    .default('true')
    .refine(
      (value) => value === 'true',
      'STRIPE_CONNECT_SANDBOX_MODE must be true for the sandbox payment flow',
    ),
  STRIPE_CONNECT_ONBOARDING_RETURN_URL: z.url(
    'STRIPE_CONNECT_ONBOARDING_RETURN_URL must be a valid URL',
  ),
  STRIPE_CONNECT_ONBOARDING_REFRESH_URL: z.url(
    'STRIPE_CONNECT_ONBOARDING_REFRESH_URL must be a valid URL',
  ),
  STRIPE_CHECKOUT_SUCCESS_URL: z.url(
    'STRIPE_CHECKOUT_SUCCESS_URL must be a valid URL',
  ),
  STRIPE_CHECKOUT_CANCEL_URL: z.url(
    'STRIPE_CHECKOUT_CANCEL_URL must be a valid URL',
  ),
  STRIPE_TIMEOUT_MS: z.string(),
  STRIPE_MAX_NETWORK_RETRIES: z.string(),

  MEILI_PORT: z.coerce.number().default(7700),
  MEILI_MASTER_KEY: z.string().min(1, 'MEILI_MASTER_KEY is required'),
});

export function validate(config: Record<string, unknown>) {
  const result = envSchema.safeParse(config);
  if (!result.success)
    throw new Error(`Config validation error: ${result.error.message}`);

  return result.data;
}
