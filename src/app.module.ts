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
import { EmbeddingsModule } from './embeddings/embeddings.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PlannerModule } from './planner/planner.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ChatModule } from './chat/chat.module';

/**
 * AppModule
 * 
 * Future responsibilities:
 * - Act as the root of the dependency injection graph.
 * - Integrate database modules (e.g. TypeORM / Prisma) for PostgreSQL connectivity.
 * - Load configuration module dynamically with validate schemas.
 * - Configure global guards, interceptors, and filters.
 */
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
    EmbeddingsModule,
    NotificationsModule,
    PlannerModule,
    DashboardModule,
    ChatModule,
    QueueModule,
    HealthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
