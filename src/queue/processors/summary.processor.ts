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
    const { documentId } = job.data;

    this.logger.log(`Generating summary for document: ${documentId}`);

    try {
      // 1. Get all chunks for this document
      const chunks = await this.summariesService.getChunksForDocument(documentId);

      if (chunks.length === 0) {
        throw new Error(`No chunks found for document: ${documentId}`);
      }

      // 2. Combine chunks into text
      const fullText = chunks.join('\n\n');

      // 3. Build prompt using prompt template
      const prompt = LEGAL_SUMMARY_PROMPT(fullText);

      // 4. Call AI
      const summary = await this.aiService.generateText(
        prompt,
        'You are an expert Nigerian legal researcher and summarizer.',
      );

      // 5. Save summary record directly by documentId
      await this.summariesService.saveSummaryForDocument(documentId, summary);

      this.logger.log(`Summary generated successfully for document: ${documentId}`);

    } catch (error) {
      this.logger.error(
        `Failed to generate summary for document: ${documentId}`,
        error instanceof Error ? error.message : String(error),
      );
      throw error;
    }
  }
}