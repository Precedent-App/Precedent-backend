import { Module } from '@nestjs/common';
import { QueueService } from './queue.service';
import { EmbeddingProcessor } from './processors/embedding.processor';
import { SummaryProcessor } from './processors/summary.processor';
import { NotificationProcessor } from './processors/notification.processor';
import { QualityProcessor } from './processors/quality.processor';

/**
 * QueueModule
 * 
 * Future responsibilities:
 * - Register QueueService and all background processors in the dependency injection container.
 * - Configure BullModule connections (Redis hostname, port, password, and SSL options).
 * - Define queues (e.g. 'embeddings-queue', 'summaries-queue', 'notifications-queue', 'quality-queue').
 * - Export QueueService for other modules to publish jobs.
 */
@Module({
  providers: [
    QueueService,
    EmbeddingProcessor,
    SummaryProcessor,
    NotificationProcessor,
    QualityProcessor,
  ],
  exports: [QueueService],
})
export class QueueModule {}
