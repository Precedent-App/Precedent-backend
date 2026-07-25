import { Injectable, Inject, Logger } from '@nestjs/common';
import type { IAiProvider } from './providers/ai-provider.interface';
import { AiProcessingException } from './exceptions/ai.exception';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    @Inject('AI_PROVIDER') private readonly aiProvider: IAiProvider,
  ) {}

  async generateText(
    prompt: string,
    systemInstruction?: string,
    model?: string,
  ): Promise<string> {
    const startTime = Date.now();

    this.logger.log(
      `generateText called — provider: "${this.aiProvider.providerName}", prompt length: ${prompt.length} chars`,
    );

    try {
      const messages: Array<{ role: string; content: string }> = [];

      if (systemInstruction && systemInstruction.trim() !== '') {
        messages.push({ role: 'system', content: systemInstruction });
      }

      messages.push({ role: 'user', content: prompt });

      const response = await this.aiProvider.generateChatCompletion(
        model,
        messages,
      );

      const durationMs = Date.now() - startTime;
      this.logger.log(
        `generateText succeeded — provider: "${this.aiProvider.providerName}", duration: ${durationMs}ms, response length: ${response.length} chars`,
      );

      return response;
    } catch (error) {
      const durationMs = Date.now() - startTime;

      if (error instanceof AiProcessingException) {
        this.logger.error(
          `generateText failed — provider: "${this.aiProvider.providerName}", duration: ${durationMs}ms, reason: ${error.message}`,
        );
        throw error;
      }

      this.logger.error(
        `generateText encountered unexpected error — provider: "${this.aiProvider.providerName}", duration: ${durationMs}ms`,
        error.stack,
      );
      throw new AiProcessingException(
        `Failed to generate response: ${error.message}`,
      );
    }
  }

  async generateEmbeddings(
    input: string | string[],
    model?: string,
  ): Promise<number[][]> {
    const startTime = Date.now();
    const inputCount = Array.isArray(input) ? input.length : 1;

    this.logger.log(
      `generateEmbeddings called — provider: "${this.aiProvider.providerName}", items: ${inputCount}`,
    );

    try {
      const embeddings = await this.aiProvider.generateEmbeddings(
        model ?? '',
        input,
      );
      const durationMs = Date.now() - startTime;
      this.logger.log(
        `generateEmbeddings succeeded — provider: "${this.aiProvider.providerName}", duration: ${durationMs}ms`,
      );
      return embeddings;
    } catch (error) {
      const durationMs = Date.now() - startTime;
      if (error instanceof AiProcessingException) {
        throw error;
      }
      this.logger.error(
        `generateEmbeddings failed — provider: "${this.aiProvider.providerName}", duration: ${durationMs}ms`,
        error.stack,
      );
      throw new AiProcessingException(
        `Failed to generate embeddings: ${error.message}`,
      );
    }
  }

  /**
   * Return the name of the currently active AI provider.
   * Used by health checks and diagnostics.
   */
  getProviderName(): string {
    return this.aiProvider.providerName;
  }

  /**
   * Perform health check against active AI provider.
   */
  async checkHealth(): Promise<Record<string, string>> {
    const providerName = this.getProviderName();
    try {
      const health = await this.aiProvider.healthCheck();
      return {
        status: health.ok ? 'ok' : 'error',
        provider: providerName,
        timestamp: new Date().toISOString(),
        ...(health.message && { details: health.message }),
      };
    } catch (error) {
      return {
        status: 'error',
        provider: providerName,
        timestamp: new Date().toISOString(),
        details: error instanceof Error ? error.message : 'Health check failed',
      };
    }
  }
}


