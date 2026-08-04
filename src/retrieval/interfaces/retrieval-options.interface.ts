export interface RetrievalOptions {
  topK?: number;
  threshold?: number;
  documentIds?: string[];
  includeMetadata?: boolean;
  metadata?: Record<string, any>;
}
