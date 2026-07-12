import { Injectable } from '@nestjs/common';
import { OpenRouterProvider } from './providers/openrouter.provider';

/**
 * AiService
 * 
 * Future responsibilities:
 * - Act as the orchestrator / gateway for all AI and LLM requests in the platform.
 * - Route requests to the active provider (e.g. OpenRouter, fallback to direct OpenAI).
 * - Monitor token usage, cost tracking, and API rate limits.
 * - Manage prompt templates and inject system guidelines dynamically.
 * - Provide embeddings generation interface for vector indexing.
 */
@Injectable()
export class AiService {
  constructor(private readonly openRouterProvider: OpenRouterProvider) {}

  /**
   * Generates a text response from the active LLM.
   */
  async generateText(
    prompt: string,
    systemInstruction?: string,
    modelName?: string,
  ): Promise<string> {
    const messages: Array<{ role: string; content: string }> = [];
    if (systemInstruction) {
      messages.push({ role: 'system', content: systemInstruction });
    }
    messages.push({ role: 'user', content: prompt });

    const activeModel = modelName || 'anthropic/claude-3.5-sonnet';
    return this.openRouterProvider.generateChatCompletion(activeModel, messages);
  }

  /**
   * Generates embedding vectors for search indexing.
   */
  async getEmbeddings(text: string, modelName?: string): Promise<number[]> {
    const activeModel = modelName || 'openai/text-embedding-3-small';
    return this.openRouterProvider.generateEmbeddings(activeModel, text);
  }
}
