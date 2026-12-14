import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpenRouter } from '@openrouter/sdk';
import { IAiProvider } from './ai-provider.interface';
import { AiProcessingException } from '../exceptions/ai.exception';
import { ModelsConfig } from '../config/models.config';

/**
 * OpenRouterProvider
 *
 * Responsibilities:
 * - Make streaming requests to the OpenRouter API endpoint.
 * - Manage OpenRouter API headers, API keys, and model references.
 * - Translate generic model requests into OpenRouter-specific payloads.
 * - Support token streaming responses.
 */
@Injectable()
export class OpenRouterProvider implements IAiProvider {
  readonly providerName = 'openrouter';

  private readonly logger = new Logger(OpenRouterProvider.name);
  private readonly client: OpenRouter;
  private readonly model: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('ai.openrouterApiKey');
    const configuredModel = this.configService.get<string>('ai.model') ?? this.configService.get<string>('AI_MODEL');
    this.model =
      configuredModel && configuredModel.trim() !== ''
        ? configuredModel
        : ModelsConfig.chat.default;

    if (!apiKey) {
      throw new Error(
        'OpenRouterProvider: OPENROUTER_API_KEY is not defined in environment configuration.',
      );
    }

    this.client = new OpenRouter({ apiKey });
  }

  /**
   * Generate a streamed chat completion via the OpenRouter API.
   * Assembles all streamed chunks into a single string response.
   */
  async generateChatCompletion(
    model?: string,
    messages: Array<{ role: string; content: string }> = [],
    options?: { temperature?: number; maxTokens?: number },
  ): Promise<string> {
    const startTime = Date.now();
    const resolvedModel =
      model && model.trim() !== '' ? model : this.model;

    this.logger.log(
      `Sending chat request — model: "${resolvedModel}", messages: ${messages.length}`,
    );

    try {
      const stream = await this.client.chat.send({
        chatRequest: {
          model: resolvedModel,
          messages: messages as any,
          stream: true,
          ...(options?.temperature !== undefined && {
            temperature: options.temperature,
          }),
          ...(options?.maxTokens !== undefined && {
            maxTokens: options.maxTokens,
          }),
        },
      });

      let response = '';
      let totalTokens = 0;

      for await (const chunk of stream as any) {
        const content = chunk.choices?.[0]?.delta?.content;
        if (content) {
          response += content;
        }
        // Capture token usage if provided in the final chunk
        if (chunk.usage?.total_tokens) {
          totalTokens = chunk.usage.total_tokens;
        }
      }

      const durationMs = Date.now() - startTime;
      this.logger.log(
        `Chat completion finished — model: "${resolvedModel}", duration: ${durationMs}ms, tokens: ${totalTokens || 'unknown'}`,
      );

      return response;
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      const durationMs = Date.now() - startTime;
      const statusCode = (error as any)?.status ?? (error as any)?.statusCode;

      this.logger.error(
        `Chat completion failed — model: "${resolvedModel}", duration: ${durationMs}ms, status: ${statusCode ?? 'unknown'}, error: ${err.message}`,
        err.stack,
      );

      throw new AiProcessingException(
        `OpenRouter request failed: ${err.message}`,
      );
    }
  }

  /**
   * Check provider connectivity and configuration status.
   */
  async healthCheck(): Promise<{ ok: boolean; message?: string }> {
    const apiKey = this.configService.get<string>('ai.openrouterApiKey');
    if (!apiKey || apiKey === 'placeholder-openrouter-key') {
      return {
        ok: false,
        message: 'OPENROUTER_API_KEY is missing or using placeholder value',
      };
    }

    try {
      await this.client.chat.send({
        chatRequest: {
          model: this.model,
          messages: [{ role: 'user', content: 'ping' }] as any,
          maxTokens: 1,
        },
      });
      return { ok: true };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Health check ping failed: ${errorMsg}`);
      return { ok: false, message: `OpenRouter ping failed: ${errorMsg}` };
    }
  }

  /**
   * Generate vector embeddings for text or batch of texts via OpenRouter.
   */
  async generateEmbeddings(
    model: string | undefined,
    input: string | string[],
  ): Promise<number[][]> {
    const startTime = Date.now();
    const resolvedModel =
      model && model.trim() !== ''
        ? model
        : ModelsConfig.embeddings.textEmbedding;

    const inputCount = Array.isArray(input) ? input.length : 1;
    this.logger.log(
      `Sending embeddings request — model: "${resolvedModel}", inputs: ${inputCount}`,
    );

    const apiKey = this.configService.get<string>('ai.openrouterApiKey');
    if (!apiKey) {
      throw new AiProcessingException(
        'OpenRouterProvider: OPENROUTER_API_KEY is not defined in environment configuration.',
      );
    }

    try {
      const response = await fetch('https://openrouter.ai/api/v1/embeddings', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://precedent-backend.local',
          'X-Title': 'Precedent Backend',
        },
        body: JSON.stringify({
          model: resolvedModel,
          input: input,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `OpenRouter API error (status ${response.status}): ${errorText}`,
        );
      }

      const body = (await response.json()) as {
        data: Array<{ embedding: number[]; index: number }>;
      };

      if (!body.data || !Array.isArray(body.data)) {
        throw new Error(
          'Invalid embeddings response from OpenRouter: missing data array',
        );
      }

      // Sort embeddings by index to preserve input order
      const embeddings = body.data
        .sort((a, b) => a.index - b.index)
        .map((item) => item.embedding);

      const durationMs = Date.now() - startTime;
      this.logger.log(
        `Embeddings request succeeded — model: "${resolvedModel}", inputs: ${inputCount}, duration: ${durationMs}ms`,
      );

      return embeddings;
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      const durationMs = Date.now() - startTime;
      this.logger.error(
        `Embeddings request failed — model: "${resolvedModel}", duration: ${durationMs}ms, error: ${err.message}`,
        err.stack,
      );

      throw new AiProcessingException(
        `OpenRouter embeddings request failed: ${err.message}`,
      );
    }
  }
}

