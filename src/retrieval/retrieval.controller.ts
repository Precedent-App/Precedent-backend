import { Controller, Post, Body } from '@nestjs/common';
import { RetrievalService } from './retrieval.service';

/**
 * RetrievalController
 * 
 * Future responsibilities:
 * - Expose endpoints for raw semantic queries and text search testing.
 * - Accept search filters like date ranges, jurisdictions, and document categories.
 * - Return ranked chunks with similarity scores for developer debugging.
 */
@Controller('retrieval')
export class RetrievalController {
  constructor(private readonly retrievalService: RetrievalService) {}

  @Post('search')
  async search(
    @Body('query') query: string,
    @Body('documentIds') documentIds?: string[],
  ): Promise<string[]> {
    return this.retrievalService.retrieveContext(query, documentIds);
  }
}
