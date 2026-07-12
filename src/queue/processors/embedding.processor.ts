import { Injectable } from '@nestjs/common';

/**
 * EmbeddingProcessor
 * 
 * Future responsibilities:
 * - Handle background vector embedding generation tasks for document chunks.
 * - Bound to BullMQ queue as a processor (e.g. `@Processor('embeddings-queue')`).
 * - Process jobs sequentially or concurrently (using `@Process('generate')` or standard worker handlers).
 * - Inject AiService to generate vector representations, and RetrievalService to store chunks.
 */
@Injectable()
export class EmbeddingProcessor {
  /**
   * Placeholder to run the embedding job logic.
   */
  async process(jobData: { documentId: string; chunkText: string }): Promise<void> {
    // Future execution:
    // 1. Generate embeddings using AiService
    // 2. Save vector embeddings & text to pgvector / Vector DB via RetrievalService
  }
}
