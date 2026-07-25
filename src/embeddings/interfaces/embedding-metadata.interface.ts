/**
 * Metadata interface for embedding vectors linked to document chunks.
 */
export interface EmbeddingMetadata {
  documentId: string;
  chunkIndex: number;
  source: 'document';
  uploadedBy: string;
  [key: string]: unknown;
}
