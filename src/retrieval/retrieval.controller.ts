import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RetrievalService } from './retrieval.service';
import { SearchDto } from './dto/search.dto';
import { RetrievalResult } from './interfaces/retrieval-result.interface';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';

@ApiTags('Internal - Vector Retrieval')
@UseGuards(SupabaseAuthGuard)
@Controller('retrieval')
export class RetrievalController {
  constructor(private readonly retrievalService: RetrievalService) {}

  @Post('search')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Internal vector similarity search across document chunks' })
  @ApiResponse({ status: 200, description: 'Relevant chunks retrieved successfully.' })
  async search(@Req() req: any, @Body() dto: SearchDto): Promise<RetrievalResult[]> {
    return this.retrievalService.retrieveForUser(req.user.id, dto.query, dto);
  }
}
