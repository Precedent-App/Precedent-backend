import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RetrievalService } from './retrieval.service';
import { SearchDto } from './dto/search.dto';
import { RetrievalResult } from './interfaces/retrieval-result.interface';

@ApiTags('Internal - Vector Retrieval')
@Controller('retrieval')
export class RetrievalController {
  constructor(private readonly retrievalService: RetrievalService) {}

  @Post('search')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Internal vector similarity search across document chunks' })
  @ApiResponse({ status: 200, description: 'Relevant chunks retrieved successfully.' })
  async search(@Body() dto: SearchDto): Promise<RetrievalResult[]> {
    return this.retrievalService.retrieveRelevantChunks(dto.query, dto);
  }
}
