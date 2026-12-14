import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { AiService } from '../../ai/ai.service';
import { SummariesService } from '../../summaries/summaries.service';
import { LEGAL_SUMMARY_PROMPT } from '../../common/prompts';
import { SummaryJobData } from '../types/queue-jobs.interface';

@Processor('summary')
@Injectable()
export class SummaryProcessor extends WorkerHost {
  private readonly logger = new Logger(SummaryProcessor.name);

  constructor(
    private readonly aiService: AiService,
    private readonly summariesService: SummariesService,
  ) {
    super();
  }

  async process(job: Job<SummaryJobData>): Promise<void> {
    const { documentId, userId, summaryId, text } = job.data;
    let ownerId = userId;

    this.logger.log(`Generating summary for ${summaryId ? `text job ${summaryId}` : `document ${documentId}`}`);

    try {
      if (!text) ownerId = await this.summariesService.ensurePendingDocumentSummary(documentId, userId);
      // 1. Get all chunks for this document
      const fullText = text ?? (await this.summariesService.getChunksForDocument(documentId, ownerId)).join('\n\n');

      // 3. Build prompt using prompt template
      const prompt = LEGAL_SUMMARY_PROMPT(fullText);

      // 4. Call AI
      const summary = await this.aiService.generateText(
        prompt,
        'You are an expert Nigerian legal researcher and summarizer.',
      );

      // 5. Save summary record directly by documentId
      if (summaryId) await this.summariesService.saveTextSummary(summaryId, summary);
      else await this.summariesService.saveSummaryForDocument(documentId, ownerId, summary);

      this.logger.log(`Summary generated successfully for ${summaryId ? `text job ${summaryId}` : `document ${documentId}`}`);

    } catch (error) {
      if (summaryId) await this.summariesService.markSummaryFailed(summaryId);
      else if (ownerId) await this.summariesService.markDocumentSummaryFailed(documentId, ownerId);
      this.logger.error(
        `Failed to generate summary for document: ${documentId}`,
        error instanceof Error ? error.message : String(error),
      );
      throw error;
    }
  }
}
