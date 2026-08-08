import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { AiService } from '../../ai/ai.service';
import { SummariesService } from '../../summaries/summaries.service';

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

  async process(job: Job): Promise<void> {
    const { documentId, summaryId } = job.data;

    this.logger.log(`Generating summary for document: ${documentId}`);

    try {
      // 1. Get all chunks for this document
      const chunks = await this.summariesService.getChunksForDocument(documentId);

      if (chunks.length === 0) {
        throw new Error(`No chunks found for document: ${documentId}`);
      }

      // 2. Combine chunks into one text
      const fullText = chunks.join('\n\n');

      // 3. Build prompt
      const prompt = `
You are a Nigerian legal research assistant. 
Summarize the following legal document clearly and concisely.
Include:
- Key facts
- Legal principles
- Court decision (if applicable)
- Important citations
- Ratio decidendi (if applicable)

Document:
${fullText}
      `.trim();

      // 4. Call AI
      const summary = await this.aiService.generateText(
        prompt,
        'You are an expert Nigerian legal researcher and summarizer.',
      );

      // 5. Save summary
      await this.summariesService.saveSummary(summaryId, summary);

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