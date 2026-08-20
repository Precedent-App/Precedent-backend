/**
 * Global application configuration factory.
 * Maps environment variables to typed configuration objects.
 * 
 * Future responsibilities:
 * - Load settings for database (PostgreSQL), storage (Supabase/S3), auth (Supabase JWT), queues (Redis), and AI APIs.
 * - Provide sensible defaults.
 */
export default () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  database: {
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432', 10),
    username: process.env.DATABASE_USER || 'postgres',
    password: process.env.DATABASE_PASSWORD || 'postgres',
    name: process.env.DATABASE_NAME || 'precedent_db',
  },
  supabase: {
    url: process.env.SUPABASE_URL || 'https://placeholder.supabase.co',
    anonKey: process.env.SUPABASE_ANON_KEY || 'placeholder-anon-key',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-service-key',
    bucket: process.env.SUPABASE_BUCKET || 'raw-documents',
  },
  ai: {
    openrouterApiKey: process.env.OPENROUTER_API_KEY || 'placeholder-openrouter-key',
  },
  redis: {
    host: process.env.REDIS_HOST || process.env.REDISHOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || process.env.REDISPORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || process.env.REDISPASSWORD || '',
  },
});
