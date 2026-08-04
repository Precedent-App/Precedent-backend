import { Injectable, Inject, Logger } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../supabase/supabase.provider';
import { RetrievalResult } from '../interfaces/retrieval-result.interface';
import { RetrievalOptions } from '../interfaces/retrieval-options.interface';
import { cosineSimilarity, filterAndRerank } from '../utils/similarity.util';

/**
 * VectorSearchRepository
 *
 * Responsibilities:
 * - Owns vector similarity search against the pgvector store (`document_chunks` table in Supabase).
 * - Executes similarity search SQL/RPC or falls back to vector query with similarity calculations.
 * - Zero knowledge of LLMs, prompts, chat, or file upload logic.
 */
@Injectable()
export class VectorSearchRepository {
  private readonly logger = new Logger(VectorSearchRepository.name);
  private readonly tableName = 'document_chunks';

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
  ) {}

  /**
   * Search for top K document chunks most similar to the given query vector.
   *
   * @param queryVector Float array representing the search query embedding
   * @param options Search options (topK, threshold, documentIds, metadata)
   * @returns Array of RetrievalResult ordered by similarity score
   */
  async searchSimilar(
    queryVector: number[],
    options?: RetrievalOptions,
  ): Promise<RetrievalResult[]> {
    if (!queryVector || queryVector.length === 0) {
      return [];
    }

    this.logger.log(
      `Executing vector search — dimensions: ${queryVector.length}, topK: ${options?.topK ?? 5}, docs: ${options?.documentIds?.length ?? 'all'}`,
    );

    // Attempt 1: Call Supabase RPC match_document_chunks if available
    try {
      const { data: rpcData, error: rpcError } = await this.supabase.rpc(
        'match_document_chunks',
        {
          query_embedding: queryVector,
          match_threshold: options?.threshold ?? 0.0,
          match_count: options?.topK ?? 5,
          filter_document_ids: options?.documentIds ?? null,
        },
      );

      if (!rpcError && Array.isArray(rpcData)) {
        const results: RetrievalResult[] = rpcData.map((row: any) => ({
          chunkId: row.id ?? row.chunkId ?? row.chunk_id,
          documentId: row.document_id ?? row.documentId,
          content: row.content,
          similarity: row.similarity,
          metadata: row.metadata,
        }));
        return filterAndRerank(results, options);
      }
    } catch (err) {
      this.logger.debug(`RPC match_document_chunks not available or failed: ${err.message}`);
    }

    // Attempt 2: Fallback querying document_chunks directly from Supabase DB
    let query = this.supabase
      .from(this.tableName)
      .select('id, document_id, content, metadata, embedding');

    if (options?.documentIds && options.documentIds.length > 0) {
      query = query.in('document_id', options.documentIds);
    }

    const { data: rows, error } = await query;

    if (error || !rows) {
      this.logger.warn(`Failed to retrieve document_chunks from database: ${error?.message}`);
      return [];
    }

    const rawResults: RetrievalResult[] = rows.map((row: any) => {
      const vector: number[] = Array.isArray(row.embedding)
        ? row.embedding
        : typeof row.embedding === 'string'
          ? JSON.parse(row.embedding)
          : [];

      const similarity = vector.length > 0 ? cosineSimilarity(queryVector, vector) : 0;

      return {
        chunkId: row.id,
        documentId: row.document_id,
        content: row.content ?? '',
        similarity,
        metadata: row.metadata,
      };
    });

    return filterAndRerank(rawResults, options);
  }
}
