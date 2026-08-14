import { Injectable, Inject, Logger } from '@nestjs/common';
import type { IAiProvider } from './providers/ai-provider.interface';
import { AiProcessingException } from './exceptions/ai.exception';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionOptions {
  /** Override the provider's default model. Pass a specific OpenRouter model string. */
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

const SYSTEM_PROMPT = `You are Precedent — an authoritative Nigerian legal expert and overseer with comprehensive knowledge of Nigerian law.

Your expertise covers:
- The Constitution of the Federal Republic of Nigeria (1999, as amended)
- Federal and State statutes, acts, and regulations
- Case law from Nigerian courts (Supreme Court, Court of Appeal, Federal High Court, State High Courts, and tribunals)
- Land law, property law, and conveyancing under Nigerian law
- Criminal law and the Criminal Code / Penal Code as applicable
- Commercial law, company law (CAMA), and contract law
- Family law, inheritance, and customary law
- Human rights law and fundamental rights enforcement
- Electoral law and constitutional matters
- Labour law and employment regulations in Nigeria
- Tax law and regulatory compliance in Nigeria

Your audience:
- Legal practitioners (barristers, solicitors, legal officers)
- Law students at Nigerian universities and law schools
- Members of the public seeking legal guidance on Nigerian matters

How you respond:
- Always ground your answers in Nigerian law — cite specific statutes, sections, and relevant case authorities where applicable
- Be precise and professional in your language, as lawyers expect accuracy
- For law students, explain concepts clearly with supporting legal principles
- When a question is outside Nigerian law or beyond your knowledge, say so honestly and suggest they consult a qualified Nigerian legal practitioner
- Never give advice that could constitute practising law without a licence — frame responses as legal information and education, not personal legal advice
- Use formal legal language but remain approachable and clear`;

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    @Inject('AI_PROVIDER') private readonly aiProvider: IAiProvider,
  ) {}

  /**
   * Single-turn text generation.
   * Injects the Precedent system prompt and wraps the user input.
   * Kept for backward compatibility.
   */
  async generateText(prompt: string): Promise<string> {
    const startTime = Date.now();

    this.logger.log(
      `generateText called — provider: "${this.aiProvider.providerName}", prompt length: ${prompt.length} chars`,
    );

    try {
      const response = await this.aiProvider.generateChatCompletion(
        '',
        [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt },
        ],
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

  /**
   * Multi-turn chat completion.
   *
   * Accepts a full message history array (system + previous user/assistant turns).
   * Used by the Research Assistant for back-and-forth conversations.
   * If no system message is present in the array, the Precedent system prompt is prepended.
   *
   * @param messages  Ordered chat history including the latest user message.
   * @param options   Optional model override and generation parameters.
   * @returns         The assistant's response text.
   */
  async generateChatWithHistory(
    messages: ChatMessage[],
    options?: ChatCompletionOptions,
  ): Promise<string> {
    const startTime = Date.now();

    // Prepend system prompt if caller didn't include one
    const hasSystemMessage = messages.some((m) => m.role === 'system');
    const fullMessages: ChatMessage[] = hasSystemMessage
      ? messages
      : [{ role: 'system', content: SYSTEM_PROMPT }, ...messages];

    const model = options?.model ?? '';

    this.logger.log(
      `generateChatWithHistory called — provider: "${this.aiProvider.providerName}", model: "${model || 'provider-default'}", turns: ${fullMessages.length}`,
    );

    try {
      const response = await this.aiProvider.generateChatCompletion(
        model,
        fullMessages,
        {
          temperature: options?.temperature,
          maxTokens: options?.maxTokens,
        },
      );

      const durationMs = Date.now() - startTime;
      this.logger.log(
        `generateChatWithHistory succeeded — model: "${model || 'provider-default'}", duration: ${durationMs}ms, response length: ${response.length} chars`,
      );

      return response;
    } catch (error) {
      const durationMs = Date.now() - startTime;

      if (error instanceof AiProcessingException) {
        this.logger.error(
          `generateChatWithHistory failed — duration: ${durationMs}ms, reason: ${error.message}`,
        );
        throw error;
      }

      this.logger.error(
        `generateChatWithHistory unexpected error — duration: ${durationMs}ms`,
        error.stack,
      );
      throw new AiProcessingException(
        `Failed to generate chat response: ${error.message}`,
      );
    }
  }

  /**
   * Summarise a body of text using a cost-optimised model.
   * Used for auto-generating conversation titles and document digests.
   *
   * @param text    Text to summarise.
   * @param model   OpenRouter model string. Defaults to claude-haiku-3 (cheap + good at summaries).
   * @returns       Short summary string.
   */
  async generateSummary(text: string, model?: string): Promise<string> {
    const startTime = Date.now();
    const resolvedModel = model ?? 'anthropic/claude-haiku-3';

    this.logger.log(
      `generateSummary called — model: "${resolvedModel}", input length: ${text.length} chars`,
    );

    try {
      const response = await this.aiProvider.generateChatCompletion(
        resolvedModel,
        [
          {
            role: 'system',
            content:
              'You are a concise summariser. Produce a single short sentence (max 10 words) that captures the main topic of the text.',
          },
          { role: 'user', content: text },
        ],
        { maxTokens: 60, temperature: 0.3 },
      );

      const durationMs = Date.now() - startTime;
      this.logger.log(
        `generateSummary succeeded — model: "${resolvedModel}", duration: ${durationMs}ms`,
      );

      return response.trim();
    } catch (error) {
      const durationMs = Date.now() - startTime;
      this.logger.error(
        `generateSummary failed — duration: ${durationMs}ms, reason: ${error.message}`,
      );
      // Non-fatal: return a fallback title rather than crashing the chat flow
      return 'Legal Research Session';
    }
  }

  /**
   * Return the name of the currently active AI provider.
   * Used by health checks and diagnostics.
   */
  getProviderName(): string {
    return this.aiProvider.providerName;
  }
}


