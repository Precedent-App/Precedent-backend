import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ResearchAssistantController } from './research-assistant.controller';
import { ResearchAssistantService } from './research-assistant.service';
import { AiModule } from '../ai/ai.module';
import { RetrievalModule } from '../retrieval/retrieval.module';

@Module({
  imports: [
    ConfigModule,
    AiModule,        // provides AiService
    RetrievalModule, // provides RetrievalService
  ],
  controllers: [ResearchAssistantController],
  providers: [ResearchAssistantService],
  exports: [ResearchAssistantService],
})
export class ResearchAssistantModule {}
