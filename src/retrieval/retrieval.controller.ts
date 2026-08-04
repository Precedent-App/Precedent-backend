import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { RetrievalService } from './retrieval.service';
import { SearchDto } from './dto/search.dto';
import { RetrievalResult } from './interfaces/retrieval-result.interface';

/**
 * RetrievalController
 *
 * Internal endpoint for testing and developer inspection of vector retrieval results.
 * Exposes POST /retrieval/search.
 */
@Controller('retrieval')
export class RetrievalController {
  constructor(private readonly retrievalService: RetrievalService) {}

  @Post('search')
  @HttpCode(HttpStatus.OK)
  async search(@Body() dto: SearchDto): Promise<RetrievalResult[]> {
    return this.retrievalService.retrieveRelevantChunks(dto.query, dto);
  }
}
