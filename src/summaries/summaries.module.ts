import { Module } from '@nestjs/common';
import { SummariesController } from './summaries.controller';
import { SummariesService } from './summaries.service';

/**
 * SummariesModule
 * 
 * Future responsibilities:
 * - Register SummariesController and SummariesService.
 * - Import QueueModule to trigger async background LLM summaries.
 * - Import AIModule for synchronous/in-thread completions.
 * - Export SummariesService for ingestion pipeline coordination.
 */
@Module({
  controllers: [SummariesController],
  providers: [SummariesService],
  exports: [SummariesService],
})
export class SummariesModule {}
