import { Controller, Get, Post, Param, Body, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SummariesService } from './summaries.service';
import { GenerateTextSummaryDto } from './dto/generate-text-summary.dto';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';

@ApiTags('Client - Case Summaries')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller('summaries')
export class SummariesController {
  constructor(private readonly summariesService: SummariesService) {}

  @Post('text')
  @ApiOperation({ summary: 'Summarize raw legal text or judgment (up to 50,000 characters)' })
  async summarizeText(@Req() req: any, @Body() dto: GenerateTextSummaryDto) {
    const userId = req.user.id;
    return this.summariesService.enqueueTextSummary(userId, dto.text, dto.title);
  }

  @Get('library')
  @ApiOperation({ summary: 'Retrieve saved briefs library for authenticated user' })
  async getLibrary(@Req() req: any) {
    const userId = req.user.id;
    return this.summariesService.getLibrary(userId);
  }

  @Get(':documentId')
  async getSummary(@Req() req: any, @Param('documentId') documentId: string) {
    return this.summariesService.getSummary(documentId, req.user.id);
  }

  @Post(':documentId/generate')
  async generateSummary(@Req() req: any, @Param('documentId') documentId: string) {
    return this.summariesService.requestSummaryGeneration(documentId, req.user.id);
  }
}
