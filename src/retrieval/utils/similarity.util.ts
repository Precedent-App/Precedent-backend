import { RetrievalResult } from '../interfaces/retrieval-result.interface';
import { RetrievalOptions } from '../interfaces/retrieval-options.interface';

/**
 * Calculates the cosine similarity between two vector embeddings.
 * Returns a value between -1.0 and 1.0 (typically 0.0 to 1.0 for normalized text embeddings).
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a || !b || a.length === 0 || b.length === 0 || a.length !== b.length) {
    return 0;
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (normA === 0 || normB === 0) {
    return 0;
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Filters and reranks retrieval results based on options (threshold, topK, metadata matching, document filters).
 */
export function filterAndRerank(
  results: RetrievalResult[],
  options?: RetrievalOptions,
): RetrievalResult[] {
  if (!results || results.length === 0) {
    return [];
  }

  let filtered = [...results];

  // 1. Filter by document IDs if specified
  if (options?.documentIds && options.documentIds.length > 0) {
    const docIdSet = new Set(options.documentIds);
    filtered = filtered.filter((item) => docIdSet.has(item.documentId));
  }

  // 2. Filter by similarity threshold if specified
  if (options?.threshold !== undefined) {
    const minThreshold = options.threshold;
    filtered = filtered.filter((item) => item.similarity >= minThreshold);
  }

  // 3. Filter by metadata key-value pairs if specified
  if (options?.metadata && Object.keys(options.metadata).length > 0) {
    const filterEntries = Object.entries(options.metadata);
    filtered = filtered.filter((item) => {
      if (!item.metadata) return false;
      return filterEntries.every(([key, value]) => item.metadata?.[key] === value);
    });
  }

  // 4. Rerank / sort by similarity descending
  filtered.sort((a, b) => b.similarity - a.similarity);

  // 5. Exclude metadata if includeMetadata is explicitly false
  if (options?.includeMetadata === false) {
    filtered = filtered.map(({ metadata, ...rest }) => rest as RetrievalResult);
  }

  // 6. Limit to topK
  const topK = options?.topK ?? 5;
  return filtered.slice(0, topK);
}
