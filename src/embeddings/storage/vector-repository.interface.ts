import { EmbeddingMetadata } from '../interfaces/embedding-metadata.interface';

export const VECTOR_REPOSITORY = 'VECTOR_REPOSITORY';

export interface VectorItem {
  chunkId: string;
  vector: number[];
  metadata?: EmbeddingMetadata;
}

export interface IVectorRepository {
  /**
   * Save a vector embedding for a specific document chunk.
   */
  saveVector(chunkId: string, vector: number[], metadata?: EmbeddingMetadata): Promise<void>;

  /**
   * Save a batch of vector embeddings for document chunks.
   */
  saveVectorBatch(items: VectorItem[]): Promise<void>;

  /**
   * Retrieve a vector embedding by chunk ID.
   */
  getVectorByChunkId(chunkId: string): Promise<VectorItem | null>;
}
