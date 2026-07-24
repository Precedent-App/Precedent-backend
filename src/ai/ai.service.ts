import { Injectable, Inject, Logger } from '@nestjs/common';
import type { IAiProvider } from './providers/ai-provider.interface';
import { AiProcessingException } from './exceptions/ai.exception';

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

  async generateText(prompt: string): Promise<string> {
    const startTime = Date.now();

    this.logger.log(
      `generateText called — provider: "${this.aiProvider.providerName}", prompt length: ${prompt.length} chars`,
    );

    try {
      const response = await this.aiProvider.generateChatCompletion(
        '', // model resolved by the provider from config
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
   * Return the name of the currently active AI provider.
   * Used by health checks and diagnostics.
   */
  getProviderName(): string {
    return this.aiProvider.providerName;
  }
}

