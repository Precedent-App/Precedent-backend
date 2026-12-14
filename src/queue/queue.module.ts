import { Module, forwardRef } from '@nestjs/common';
import {  BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { QueueService } from './queue.service';
import { EmbeddingProcessor } from './processors/embedding.processor';
import { SummaryProcessor } from './processors/summary.processor';
import { NotificationProcessor } from './processors/notification.processor';
import { QualityProcessor } from './processors/quality.processor';
import { DocumentProcessor } from './processors/document.processor';
import { DocumentsModule } from '../documents/documents.module';
import { SummariesModule } from '../summaries/summaries.module';
import { AiModule } from '../ai/ai.module';
import { EmbeddingsModule } from '../embeddings/embeddings.module';
import { SupabaseModule } from '../supabase/supabase.module';
import { NotificationsModule } from '../notifications/notifications.module';


@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get('redis.host'),
          port: config.get('redis.port'),
          password: config.get('redis.password'),
        }
      }),
    }),
    BullModule.registerQueue(
      {
        name: 'document-processing',
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: 'exponential', delay: 2000 },
          removeOnComplete: true,
          removeOnFail: 100,
        },
      },
      {
        name: 'summary',
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: 'exponential', delay: 2000 },
          removeOnComplete: true,
          removeOnFail: 100,
        },
      },
      {
        name: 'embedding',
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: 'exponential', delay: 1000 },
          removeOnComplete: true,
          removeOnFail: 100,
        },
      },
      {
        name: 'notification',
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: 'exponential', delay: 1000 },
          removeOnComplete: true,
          removeOnFail: 100,
        },
      },
      {
        name: 'quality',
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: 'exponential', delay: 1000 },
          removeOnComplete: true,
          removeOnFail: 100,
        },
      },
    ),
    forwardRef(() => DocumentsModule),
    forwardRef(() => SummariesModule),
    forwardRef(() => AiModule),
    EmbeddingsModule,
    SupabaseModule,
    NotificationsModule,
  ],
  providers: [
    QueueService,
    DocumentProcessor,
    EmbeddingProcessor,
    SummaryProcessor,
    NotificationProcessor,
    QualityProcessor,
  ],
  exports: [
    QueueService,
    BullModule,
  ],
})
export class QueueModule {}
