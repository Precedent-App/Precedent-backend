import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration';
import { validateEnv } from './config/env.validation';
import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DocumentsModule } from './documents/documents.module';
import { StorageModule } from './storage/storage.module';
import { ConversationsModule } from './conversations/conversations.module';
import { SummariesModule } from './summaries/summaries.module';
import { RetrievalModule } from './retrieval/retrieval.module';
import { AiModule } from './ai/ai.module';
import { QueueModule } from './queue/queue.module';
import { HealthModule } from './health/health.module';
import { ResearchAssistantModule } from './research-assistant/research-assistant.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate: validateEnv,
    }),
    AuthModule,
    UsersModule,
    DocumentsModule,
    StorageModule,
    ConversationsModule,
    SummariesModule,
    RetrievalModule,
    AiModule,
    QueueModule,
    HealthModule,
    ResearchAssistantModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}

