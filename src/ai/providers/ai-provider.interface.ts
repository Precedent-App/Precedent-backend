
//   Common interface representing an AI API integration.
//   Enables swapping between providers (OpenRouter, OpenAI, Anthropic) seamlessly.
//      Future responsibilities:
//   Define parameter options (temperature, topP, maxTokens).
//  Expose streaming endpoints.
export interface IAiProvider {
  // Name of the provider (e.g. 'openrouter', 'openai').
  readonly providerName: string;

  // Generates a text completion based on prompt instructions and messages.
  generateChatCompletion(
    model: string | undefined,
    messages: Array<{ role: string; content: string }>,
    options?: { temperature?: number; maxTokens?: number },
  ): Promise<string>;

  // Generates vector embeddings for text or batch of texts.
  generateEmbeddings(model: string, input: string | string[]): Promise<number[][]>;

  // Checks provider connectivity and configuration status.
  healthCheck(): Promise<{ ok: boolean; message?: string }>;
}

