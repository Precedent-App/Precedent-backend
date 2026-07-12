import { Module } from '@nestjs/common';
import { RetrievalController } from './retrieval.controller';
import { RetrievalService } from './retrieval.service';

/**
 * RetrievalModule
 * 
 * Future responsibilities:
 * - Register RetrievalController and RetrievalService.
 * - Import AIModule to call embedding generation models.
 * - Export RetrievalService for the ChatModule to use during prompt context extraction.
 */
@Module({
  controllers: [RetrievalController],
  providers: [RetrievalService],
  exports: [RetrievalService],
})
export class RetrievalModule {}
