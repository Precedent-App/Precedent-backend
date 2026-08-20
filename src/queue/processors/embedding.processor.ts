import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { EmbeddingJobData } from '../types/queue-jobs.interface';

@Processor('embedding')
@Injectable()
export class EmbeddingProcessor extends WorkerHost {
  private readonly logger = new Logger(EmbeddingProcessor.name);

  async process(job: Job<EmbeddingJobData>): Promise<void> {
    const { documentId, chunkId } = job.data;
    this.logger.log(
      `Processing embedding job for document: ${documentId}${chunkId ? `, chunk: ${chunkId}` : ''}`,
    );
    // Worker retrieves chunk content from database/storage by documentId/chunkId,
    // generates embeddings via EmbeddingsService, and persists to SupabaseVectorRepository.
  }
}
