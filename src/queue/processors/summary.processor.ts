import { Injectable } from '@nestjs/common';

/**
 * SummaryProcessor
 * 
 * Future responsibilities:
 * - Handle background document summarization tasks.
 * - Bound to BullMQ queue as a processor (e.g. `@Processor('summaries-queue')`).
 * - Inject AiService/SummariesService to run LLM summarization.
 * - Update Document summary states and metadata in the database once complete.
 */
@Injectable()
export class SummaryProcessor {
  /**
   * Placeholder to run the summarization job.
   */
  async process(jobData: { documentId: string }): Promise<void> {
    // Future execution:
    // 1. Fetch raw text of the document
    // 2. Call AiService to produce summary
    // 3. Save generated summary to database via SummariesService
  }
}
