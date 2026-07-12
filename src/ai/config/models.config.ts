/**
 * Configuration registry for supported AI models.
 * Helps prevent hardcoded strings throughout the application.
 */
export const ModelsConfig = {
  chat: {
    // Default model used for chat
    default: 'anthropic/claude-3.5-sonnet',
    
    // Fast model used for summaries / quality reviews
    fast: 'meta-llama/llama-3-8b-instruct',
    
    // Fallback model
    fallback: 'openai/gpt-4o-mini',
  },
  embeddings: {
    // Standard embedding model
    textEmbedding: 'openai/text-embedding-3-small',
  },
  limits: {
    defaultMaxTokens: 4096,
    defaultTemperature: 0.2,
  },
};
