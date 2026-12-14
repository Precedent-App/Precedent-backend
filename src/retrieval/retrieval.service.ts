import { Injectable, Logger, BadRequestException, Inject, InternalServerErrorException } from '@nestjs/common';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { EmbeddingService } from '../embeddings/embeddings.service';
import { VectorSearchRepository } from './repositories/vector-search.repository';
import { RetrievalResult } from './interfaces/retrieval-result.interface';
import { RetrievalOptions } from './interfaces/retrieval-options.interface';

/**
 * RetrievalService
 *
 * The heart of the Retrieval module.
 * Single Responsibility: "Given a query, return the most relevant context."
 *
 * Pipeline:
 * User Question → EmbeddingService.generateEmbedding() → VectorSearchRepository.searchSimilar() → Top K Chunks → Return
 *
 * Does NOT know how to:
 * - upload PDFs
 * - extract text
 * - call LLMs or generate chat answers
 * - construct prompts
 */
@Injectable()
export class RetrievalService {
  private readonly logger = new Logger(RetrievalService.name);

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly embeddingService: EmbeddingService,
    private readonly vectorSearchRepository: VectorSearchRepository,
  ) {}

  async retrieveForUser(userId: string, query: string, options?: RetrievalOptions): Promise<RetrievalResult[]> {
    const { data, error } = await this.supabase.from('documents').select('id').eq('user_id', userId);
    if (error) throw new InternalServerErrorException(`Could not scope retrieval to user documents: ${error.message}`);
    const ownedIds = (data ?? []).map((document) => document.id);
    const allowedIds = options?.documentIds
      ? ownedIds.filter((id) => options.documentIds!.includes(id))
      : ownedIds;
    if (!allowedIds.length) return [];
    return this.retrieveRelevantChunks(query, { ...options, documentIds: allowedIds });
  }

  /**
   * Retrieve top relevant document chunks matching the query string.
   *
   * @param query User search query string
   * @param options Filtering, thresholding, and topK configuration options
   * @returns Array of RetrievalResult containing chunk content, IDs, and similarity scores
   */
  async retrieveRelevantChunks(
    query: string,
    options?: RetrievalOptions,
  ): Promise<RetrievalResult[]> {
    if (!query || query.trim() === '') {
      throw new BadRequestException('RetrievalService.retrieveRelevantChunks: query cannot be empty.');
    }

    this.logger.log(`Retrieving relevant chunks for query: "${query}"`);

    // 1. Generate query embedding
    const queryVector = await this.embeddingService.generateEmbedding(query);

    // 2. Perform vector similarity search
    const results = await this.vectorSearchRepository.searchSimilar(queryVector, options);

    this.logger.log(`Retrieved ${results.length} relevant chunks for query: "${query}"`);
    return results;
  }

  /**
   * Scopes retrieval specifically to a single document ID.
   *
   * @param documentId Document unique identifier
   * @param query User search query string
   * @param options Additional retrieval options
   */
  async retrieveForDocument(
    documentId: string,
    query: string,
    options?: RetrievalOptions,
  ): Promise<RetrievalResult[]> {
    if (!documentId) {
      throw new BadRequestException('RetrievalService.retrieveForDocument: documentId is required.');
    }

    const mergedOptions: RetrievalOptions = {
      ...options,
      documentIds: [documentId],
    };

    return this.retrieveRelevantChunks(query, mergedOptions);
  }

  /**
   * Executes similarity search across all indexed documents without document ID constraints.
   *
   * @param query User search query string
   * @param options Additional retrieval options
   */
  async retrieveAcrossDocuments(
    query: string,
    options?: RetrievalOptions,
  ): Promise<RetrievalResult[]> {
    const { documentIds, ...cleanOptions } = options || {};
    return this.retrieveRelevantChunks(query, cleanOptions);
  }

  /**
   * Executes similarity search with hard metadata filtering (e.g. jurisdiction, state, court).
   *
   * @param query User search query string
   * @param metadataFilter Key-value metadata constraints
   * @param options Additional retrieval options
   */
  async retrieveByMetadata(
    query: string,
    metadataFilter: Record<string, any>,
    options?: RetrievalOptions,
  ): Promise<RetrievalResult[]> {
    const mergedOptions: RetrievalOptions = {
      ...options,
      metadata: {
        ...(options?.metadata || {}),
        ...metadataFilter,
      },
    };

    return this.retrieveRelevantChunks(query, mergedOptions);
  }
}
