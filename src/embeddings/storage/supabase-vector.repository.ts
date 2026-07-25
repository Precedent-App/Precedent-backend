import { Injectable, Inject, Logger } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { IVectorRepository, VectorItem } from './vector-repository.interface';
import { EmbeddingMetadata } from '../interfaces/embedding-metadata.interface';
import { SUPABASE_CLIENT } from '../../supabase/supabase.provider';

/**
 * SupabaseVectorRepository
 *
 * Production implementation of IVectorRepository.
 * Updates and retrieves vector embeddings on the `document_chunks` table using Supabase.
 * No raw text is duplicated — chunk content lives on `document_chunks`.
 */
@Injectable()
export class SupabaseVectorRepository implements IVectorRepository {
  private readonly logger = new Logger(SupabaseVectorRepository.name);
  private readonly tableName = 'document_chunks';

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
  ) {}

  async saveVector(chunkId: string, vector: number[], metadata?: EmbeddingMetadata): Promise<void> {
    this.logger.log(`Saving vector embedding for chunkId "${chunkId}" (${vector.length} dimensions)`);

    const payload: Record<string, any> = {
      id: chunkId,
      embedding: vector,
    };

    if (metadata) {
      payload.metadata = metadata;
    }

    const { error } = await this.supabase
      .from(this.tableName)
      .upsert(payload, { onConflict: 'id' });

    if (error) {
      this.logger.error(`Failed to save vector embedding for chunk "${chunkId}": ${error.message}`, error);
      throw new Error(`SupabaseVectorRepository.saveVector failed: ${error.message}`);
    }
  }

  async saveVectorBatch(items: VectorItem[]): Promise<void> {
    if (items.length === 0) return;

    this.logger.log(`Saving batch of ${items.length} vector embeddings to "${this.tableName}"`);

    const records = items.map((item) => ({
      id: item.chunkId,
      embedding: item.vector,
      ...(item.metadata && { metadata: item.metadata }),
    }));

    const { error } = await this.supabase
      .from(this.tableName)
      .upsert(records, { onConflict: 'id' });

    if (error) {
      this.logger.error(`Failed to save vector batch: ${error.message}`, error);
      throw new Error(`SupabaseVectorRepository.saveVectorBatch failed: ${error.message}`);
    }
  }

  async getVectorByChunkId(chunkId: string): Promise<VectorItem | null> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('id, embedding, metadata')
      .eq('id', chunkId)
      .single();

    if (error || !data) {
      return null;
    }

    return {
      chunkId: data.id,
      vector: data.embedding,
      metadata: data.metadata as EmbeddingMetadata,
    };
  }
}
