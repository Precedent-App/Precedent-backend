import { Controller, Get, Post, Param, Body, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SummariesService } from './summaries.service';
import { GenerateTextSummaryDto } from './dto/generate-text-summary.dto';

@ApiTags('Client - Case Summaries')
@ApiBearerAuth()
@Controller('summaries')
export class SummariesController {
  constructor(private readonly summariesService: SummariesService) {}

  @Post('text')
  @ApiOperation({ summary: 'Summarize raw legal text or judgment (up to 50,000 characters)' })
  async summarizeText(@Req() req: any, @Body() dto: GenerateTextSummaryDto) {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.summariesService.enqueueTextSummary(userId, dto.text, dto.title);
  }

  @Get('library')
  @ApiOperation({ summary: 'Retrieve saved briefs library for authenticated user' })
  async getLibrary(@Req() req: any) {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.summariesService.getLibrary(userId);
  }

  @Get(':documentId')
  async getSummary(@Param('documentId') documentId: string) {
    return this.summariesService.getSummary(documentId);
  }

  @Post(':documentId/generate')
  async generateSummary(@Param('documentId') documentId: string) {
    return this.summariesService.requestSummaryGeneration(documentId);
  }
}
