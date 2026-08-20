import { Controller, Get, Post, Param } from '@nestjs/common';
import { SummariesService } from './summaries.service';

@Controller('summaries')
export class SummariesController {
  constructor(private readonly summariesService: SummariesService) {}

  @Get(':documentId')
  async getSummary(@Param('documentId') documentId: string) {
    return this.summariesService.getSummary(documentId);
  }

  @Post(':documentId/generate')
  async generateSummary(@Param('documentId') documentId: string) {
    return this.summariesService.requestSummaryGeneration(documentId);
  }
}
