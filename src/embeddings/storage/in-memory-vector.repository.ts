import { Injectable, Logger } from '@nestjs/common';
import { IVectorRepository, VectorItem } from './vector-repository.interface';
import { EmbeddingMetadata } from '../interfaces/embedding-metadata.interface';

/**
 * InMemoryVectorRepository
 *
 * Test-only implementation of IVectorRepository.
 * Keeps vectors in memory for unit testing without requiring Supabase or external DB.
 */
@Injectable()
export class InMemoryVectorRepository implements IVectorRepository {
  private readonly logger = new Logger(InMemoryVectorRepository.name);
  private readonly store = new Map<string, VectorItem>();

  async saveVector(chunkId: string, vector: number[], metadata?: EmbeddingMetadata): Promise<void> {
    this.logger.debug(`InMemoryVectorRepository: saving vector for chunk ${chunkId}`);
    this.store.set(chunkId, { chunkId, vector, metadata });
  }

  async saveVectorBatch(items: VectorItem[]): Promise<void> {
    this.logger.debug(`InMemoryVectorRepository: saving batch of ${items.length} vectors`);
    for (const item of items) {
      this.store.set(item.chunkId, item);
    }
  }

  async getVectorByChunkId(chunkId: string): Promise<VectorItem | null> {
    return this.store.get(chunkId) ?? null;
  }

  /**
   * Helper method for unit tests to clear stored vectors.
   */
  clear(): void {
    this.store.clear();
  }

  /**
   * Helper method for unit tests to get count of stored items.
   */
  size(): number {
    return this.store.size;
  }
}
