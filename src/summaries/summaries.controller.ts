import { Controller, Get, Post, Param } from '@nestjs/common';
import { SummariesService } from './summaries.service';

/**
 * SummariesController
 * 
 * Future responsibilities:
 * - Expose endpoints to query summaries, request manual regenerations, or update draft text.
 * - Format output fields including bulleted lists, metadata fields, and action points.
 */
@Controller('summaries')
export class SummariesController {
  constructor(private readonly summariesService: SummariesService) {}

  @Get(':documentId')
  async getSummary(@Param('documentId') documentId: string): Promise<string> {
    return this.summariesService.getSummary(documentId);
  }

  @Post(':documentId/generate')
  async generateSummary(@Param('documentId') documentId: string): Promise<string> {
    return this.summariesService.requestSummaryGeneration(documentId);
  }
}
