import { Test, TestingModule } from '@nestjs/testing';
import { RetrievalService } from './retrieval.service';

describe('RetrievalService', () => {
  let service: RetrievalService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RetrievalService],
    }).compile();

    service = module.get<RetrievalService>(RetrievalService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('retrieveContext', () => {
    it('should return retrieved context chunks for query', async () => {
      const result = await service.retrieveContext('breach of contract');

      expect(Array.isArray(result)).toBe(true);
      expect(result[0]).toContain('breach of contract');
      expect(result[1]).toContain('none');
    });

    it('should list document filters if provided', async () => {
      const result = await service.retrieveContext('breach of contract', ['doc-1', 'doc-2']);

      expect(result[1]).toContain('doc-1, doc-2');
    });
  });

  describe('indexDocumentChunks', () => {
    it('should complete indexation without error', async () => {
      await expect(
        service.indexDocumentChunks('doc-1', 'full text content'),
      ).resolves.toBeUndefined();
    });
  });
});
