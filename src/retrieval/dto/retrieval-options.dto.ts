import { RetrievalOptions } from '../interfaces/retrieval-options.interface';

export class RetrievalOptionsDto implements RetrievalOptions {
  topK?: number;
  threshold?: number;
  documentIds?: string[];
  includeMetadata?: boolean;
  metadata?: Record<string, any>;
}
