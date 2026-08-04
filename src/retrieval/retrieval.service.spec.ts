import { Test, TestingModule } from '@nestjs/testing';
import { RetrievalService } from './retrieval.service';
import { EmbeddingService } from '../embeddings/embeddings.service';
import { VectorSearchRepository } from './repositories/vector-search.repository';
import { RetrievalResult } from './interfaces/retrieval-result.interface';
import { BadRequestException } from '@nestjs/common';

describe('RetrievalService', () => {
  let service: RetrievalService;
  let embeddingService: jest.Mocked<EmbeddingService>;
  let vectorSearchRepository: jest.Mocked<VectorSearchRepository>;

  const mockQueryResult = [0.1, 0.2, 0.3];
  const mockRetrievalResults: RetrievalResult[] = [
    {
      chunkId: 'chunk-1',
      documentId: 'doc-100',
      content: 'Ratio decidendi in Aoko v. Fagbemi...',
      similarity: 0.92,
      metadata: { court: 'Supreme Court', jurisdiction: 'Nigeria' },
    },
    {
      chunkId: 'chunk-2',
      documentId: 'doc-101',
      content: 'Negligence standards in landmark cases...',
      similarity: 0.85,
      metadata: { court: 'High Court', jurisdiction: 'Nigeria' },
    },
  ];

  beforeEach(async () => {
    const mockEmbeddingService = {
      generateEmbedding: jest.fn().mockResolvedValue(mockQueryResult),
    };

    const mockVectorSearchRepository = {
      searchSimilar: jest.fn().mockResolvedValue(mockRetrievalResults),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RetrievalService,
        { provide: EmbeddingService, useValue: mockEmbeddingService },
        { provide: VectorSearchRepository, useValue: mockVectorSearchRepository },
      ],
    }).compile();

    service = module.get<RetrievalService>(RetrievalService);
    embeddingService = module.get(EmbeddingService);
    vectorSearchRepository = module.get(VectorSearchRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('retrieveRelevantChunks', () => {
    it('should generate embedding and search vector repository for valid query', async () => {
      const results = await service.retrieveRelevantChunks('Explain ratio decidendi');

      expect(embeddingService.generateEmbedding).toHaveBeenCalledWith('Explain ratio decidendi');
      expect(vectorSearchRepository.searchSimilar).toHaveBeenCalledWith(mockQueryResult, undefined);
      expect(results).toEqual(mockRetrievalResults);
    });

    it('should pass retrieval options to vector search repository', async () => {
      const options = { topK: 3, threshold: 0.8, documentIds: ['doc-100'] };
      await service.retrieveRelevantChunks('Explain ratio decidendi', options);

      expect(vectorSearchRepository.searchSimilar).toHaveBeenCalledWith(mockQueryResult, options);
    });

    it('should throw BadRequestException when query is empty string', async () => {
      await expect(service.retrieveRelevantChunks('')).rejects.toThrow(BadRequestException);
      await expect(service.retrieveRelevantChunks('   ')).rejects.toThrow(BadRequestException);
    });
  });

  describe('retrieveForDocument', () => {
    it('should filter search specifically by documentId', async () => {
      await service.retrieveForDocument('doc-100', 'Explain negligence');

      expect(embeddingService.generateEmbedding).toHaveBeenCalledWith('Explain negligence');
      expect(vectorSearchRepository.searchSimilar).toHaveBeenCalledWith(mockQueryResult, {
        documentIds: ['doc-100'],
      });
    });

    it('should throw BadRequestException if documentId is missing', async () => {
      await expect(service.retrieveForDocument('', 'query')).rejects.toThrow(BadRequestException);
    });
  });

  describe('retrieveAcrossDocuments', () => {
    it('should execute similarity search across all documents without doc filters', async () => {
      await service.retrieveAcrossDocuments('Explain ratio decidendi', {
        topK: 5,
        documentIds: ['should-be-ignored'],
      });

      expect(vectorSearchRepository.searchSimilar).toHaveBeenCalledWith(mockQueryResult, {
        topK: 5,
      });
    });
  });

  describe('retrieveByMetadata', () => {
    it('should apply metadata filters to retrieval options', async () => {
      const metadataFilter = { court: 'Supreme Court' };
      await service.retrieveByMetadata('Explain ratio decidendi', metadataFilter);

      expect(vectorSearchRepository.searchSimilar).toHaveBeenCalledWith(mockQueryResult, {
        metadata: { court: 'Supreme Court' },
      });
    });
  });
});
