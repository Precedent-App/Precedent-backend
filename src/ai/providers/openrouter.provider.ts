import { Injectable } from '@nestjs/common';
import { IAiProvider } from './ai-provider.interface';

/**
 * OpenRouterProvider
 * 
 * Future responsibilities:
 * - Make HTTP/Fetch requests to the OpenRouter API endpoint.
 * - Manage OpenRouter API headers, API keys, and model references.
 * - Translate generic models request into OpenRouter-specific payloads.
 * - Support token streaming responses.
 */
@Injectable()
export class OpenRouterProvider implements IAiProvider {
  readonly providerName = 'openrouter';

  async generateChatCompletion(
    model: string,
    messages: Array<{ role: string; content: string }>,
    options?: { temperature?: number; maxTokens?: number },
  ): Promise<string> {
    // Future implementation will call OpenRouter API
    return `OpenRouterProvider.generateChatCompletion placeholder (model: ${model}, messages count: ${messages.length})`;
  }

  async generateEmbeddings(model: string, text: string): Promise<number[]> {
    // Future implementation will generate vector embeddings
    // Returning a dummy 1536-dimension float array for compilation/testing
    return new Array(1536).fill(0.0);
  }
}
