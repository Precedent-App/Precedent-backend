import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { OpenRouterProvider } from './providers/openrouter.provider';

/**
 * AiModule
 * 
 * Future responsibilities:
 * - Register AiService and providers (OpenRouter, local tokenizers).
 * - Configure HTTP client/service details (timeouts, retries) for external AI calls.
 * - Export AiService to other modules (Retrieval, Chat, Summaries, and background processors).
 */
@Module({
  providers: [AiService, OpenRouterProvider],
  exports: [AiService],
})
export class AiModule {}
