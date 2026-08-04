export interface RetrievalResult {
  chunkId: string;
  documentId: string;
  content: string;
  similarity: number;
  metadata?: Record<string, any>;
}
