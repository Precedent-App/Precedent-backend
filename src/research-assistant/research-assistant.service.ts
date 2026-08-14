import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AiService, ChatMessage } from '../ai/ai.service';
import { RetrievalService } from '../retrieval/retrieval.service';
import { ResearchQueryDto } from './dto/research-query.dto';

/**
 * ResearchAssistantService
 *
 * Orchestrates standalone (one-shot) legal research queries.
 * Unlike the Conversations flow, these queries have no persisted thread —
 * they are stateless: query in, grounded legal answer out.
 *
 * Responsibilities:
 * - Select the appropriate AI model based on query complexity.
 * - Retrieve relevant document context via RAG.
 * - Build a focused legal research prompt.
 * - Call AiService and return a structured response.
 */
@Injectable()
export class ResearchAssistantService {
  private readonly logger = new Logger(ResearchAssistantService.name);

  constructor(
    private readonly aiService: AiService,
    private readonly retrievalService: RetrievalService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Conduct a standalone legal research query.
   *
   * @param dto  The research query payload.
   * @returns    Grounded AI answer, model used, retrieved chunks, and a short title.
   */
  async conductResearch(dto: ResearchQueryDto) {
    this.logger.log(
      `conductResearch — query length: ${dto.query.length}, documentIds: ${dto.documentIds?.length ?? 0}, reasoning: ${dto.useReasoningModel ?? false}`,
    );

    // 1. Select model
    const model = this.selectModel(dto.query, dto.useReasoningModel);

    // 2. Retrieve RAG context
    let retrievedChunks: string[] = [];
    try {
      retrievedChunks = await this.retrievalService.retrieveContext(
        dto.query,
        dto.documentIds,
      );
    } catch (err) {
      this.logger.warn(
        `RAG retrieval failed (non-fatal): ${err.message}`,
      );
    }

    // 3. Build prompt
    const messages = this.buildResearchPrompt(dto.query, retrievedChunks);

    // 4. Get AI answer
    const answer = await this.aiService.generateChatWithHistory(messages, {
      model,
    });

    // 5. Generate a short query title (non-blocking — run concurrently)
    const summaryModel = this.configService.get<string>(
      'research.summaryModel',
    )!;
    const queryTitle = await this.aiService
      .generateSummary(dto.query, summaryModel)
      .catch(() => 'Legal Research Query');

    this.logger.log(
      `conductResearch completed — model: "${model}", chunks: ${retrievedChunks.length}, title: "${queryTitle}"`,
    );

    return {
      answer,
      modelUsed: model,
      retrievedChunks,
      queryTitle,
    };
  }

  /**
   * Select the best model for a given query.
   *
   * Routing heuristic:
   * - Explicit `useReasoningModel: true` → deepseek (near-GPT-4, best for complex reasoning).
   * - Queries containing complexity signals (e.g. "compare", "analyse", "constitutional") → reasoning.
   * - Everything else → Gemini Flash (fast, cheap, 1M context — ideal for RAG retrieval).
   *
   * All models accessed via OpenRouter; no additional API keys needed.
   */
  selectModel(query: string, forceReasoning?: boolean): string {
    const chatModel = this.configService.get<string>('research.chatModel')!;
    const reasoningModel = this.configService.get<string>(
      'research.reasoningModel',
    )!;

    if (forceReasoning) return reasoningModel;

    // Heuristic keyword-based routing for complex queries
    const complexitySignals = [
      'compare',
      'analyse',
      'analyze',
      'distinguish',
      'constitutional',
      'jurisdiction',
      'conflict',
      'doctrine',
      'landmark',
      'precedent',
      'vs',
      'versus',
    ];

    const lowerQuery = query.toLowerCase();
    const isComplex = complexitySignals.some((signal) =>
      lowerQuery.includes(signal),
    );

    return isComplex ? reasoningModel : chatModel;
  }

  /**
   * Build the message array for a one-shot research prompt.
   *
   * Injects retrieved document context as a system message immediately
   * before the user query for maximum grounding.
   * AiService will prepend the Nigerian legal system prompt automatically.
   */
  buildResearchPrompt(
    query: string,
    contextChunks: string[],
  ): ChatMessage[] {
    const messages: ChatMessage[] = [];

    // Inject RAG context if available and non-placeholder
    const hasRealContext =
      contextChunks.length > 0 &&
      contextChunks.some((c) => !c.toLowerCase().includes('placeholder'));

    if (hasRealContext) {
      const contextBlock = contextChunks
        .map((chunk, i) => `[Excerpt ${i + 1}]\n${chunk}`)
        .join('\n\n');

      messages.push({
        role: 'system',
        content:
          `The following excerpts from Nigerian legal documents are relevant. ` +
          `Ground your research answer in these materials where applicable:\n\n${contextBlock}`,
      });
    }

    messages.push({ role: 'user', content: query });

    return messages;
  }
}
