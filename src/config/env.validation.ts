/**
 * Environment variable validation function/schema.
 * 
 * Future responsibilities:
 * - Validate presence and correctness of environment variables (e.g. PORT, DATABASE_URL, OPENROUTER_API_KEY) at application startup.
 * - Throw descriptive errors if required keys are missing or formatted incorrectly.
 * - Typically uses class-validator with class-transformer, or a schema library like Zod/Joi.
 */
export function validateEnv(config: Record<string, any>): Record<string, any> {
  const requiredEnvVars = [
    'SUPABASE_URL',
    'SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'OPENROUTER_API_KEY',
  ];

  for (const envVar of requiredEnvVars) {
    if (!config[envVar]) {
      throw new Error(`Config validation error: Missing required environment variable: ${envVar}`);
    }
  }

  return config;
}
