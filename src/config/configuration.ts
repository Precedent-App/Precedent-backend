/**
 * Global application configuration factory.
 * Maps environment variables to typed configuration objects.
 *
 * Responsibilities:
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
    serviceRoleKey:
      process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-service-key',
    bucket: process.env.SUPABASE_BUCKET || 'raw-documents',
  },
  ai: {
    openrouterApiKey:
      process.env.OPENROUTER_API_KEY || 'placeholder-openrouter-key',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
  },
  /**
   * Research Assistant — multi-provider model routing.
   * All models accessed via OpenRouter (single API key, different model strings).
   *
   * Model selection strategy:
   *  - chatModel:      google/gemini-flash-1.5  — 1M context, fast, cheap. Primary RAG chat.
   *  - reasoningModel: deepseek/deepseek-chat   — near-GPT-4 reasoning at fraction of cost.
   *  - summaryModel:   anthropic/claude-haiku-3 — excellent structured summarisation.
   *  - embedModel:     openai/text-embedding-3-small — lowest $/token for vector embeddings.
   */
  research: {
    chatModel:
      process.env.RESEARCH_CHAT_MODEL || 'google/gemini-flash-1.5',
    reasoningModel:
      process.env.RESEARCH_REASONING_MODEL || 'deepseek/deepseek-chat',
    summaryModel:
      process.env.RESEARCH_SUMMARY_MODEL || 'anthropic/claude-haiku-3',
    embedModel:
      process.env.RESEARCH_EMBED_MODEL || 'openai/text-embedding-3-small',
  },
});
