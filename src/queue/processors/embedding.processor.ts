import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger, Inject, InternalServerErrorException } from '@nestjs/common';
import { EmbeddingJobData } from '../types/queue-jobs.interface';
import { EmbeddingService } from '../../embeddings/embeddings.service';
import { VECTOR_REPOSITORY } from '../../embeddings/storage/vector-repository.interface';
import type { IVectorRepository } from '../../embeddings/storage/vector-repository.interface';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../supabase/supabase.provider';

@Processor('embedding')
@Injectable()
export class EmbeddingProcessor extends WorkerHost {
  private readonly logger = new Logger(EmbeddingProcessor.name);

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly embeddingService: EmbeddingService,
    @Inject(VECTOR_REPOSITORY) private readonly vectorRepository: IVectorRepository,
  ) { super(); }

  async process(job: Job<EmbeddingJobData>): Promise<void> {
    const { documentId, chunkId } = job.data;
    this.logger.log(`Processing embeddings for document: ${documentId}${chunkId ? `, chunk: ${chunkId}` : ''}`);
    const chunks: any[] = [];
    const pageSize = 500;
    for (let offset = 0; ; offset += pageSize) {
      let query = this.supabase.from('document_chunks').select('id, document_id, chunk_index, content, metadata').eq('document_id', documentId);
      if (chunkId) query = query.eq('id', chunkId);
      const { data: page, error } = await query.order('chunk_index').range(offset, offset + pageSize - 1);
      if (error) throw new InternalServerErrorException(`Could not load chunks for embedding: ${error.message}`);
      chunks.push(...(page ?? []));
      if (!page || page.length < pageSize) break;
    }
    if (!chunks?.length) return;

    const { data: document, error: documentError } = await this.supabase.from('documents').select('user_id').eq('id', documentId).maybeSingle();
    if (documentError) throw new InternalServerErrorException(`Could not load document owner: ${documentError.message}`);
    const vectors = await this.embeddingService.generateBatchEmbeddings(chunks.map((chunk) => chunk.content));
    if (vectors.length !== chunks.length || vectors.some((vector) => !vector?.length)) {
      throw new Error('Embedding provider returned an incomplete vector batch.');
    }
    await this.vectorRepository.saveVectorBatch(chunks.map((chunk, index) => ({
      chunkId: chunk.id,
      vector: vectors[index],
      metadata: {
        ...(chunk.metadata ?? {}),
        documentId,
        chunkIndex: chunk.chunk_index,
        source: 'document',
        uploadedBy: document?.user_id ?? '',
      },
    })));
    this.logger.log(`Saved ${chunks.length} embeddings for document ${documentId}`);
  }
}
