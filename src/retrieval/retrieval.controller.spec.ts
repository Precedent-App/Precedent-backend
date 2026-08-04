import { Test, TestingModule } from '@nestjs/testing';
import { RetrievalController } from './retrieval.controller';
import { RetrievalService } from './retrieval.service';
import { RetrievalResult } from './interfaces/retrieval-result.interface';

describe('RetrievalController', () => {
  let controller: RetrievalController;
  let service: jest.Mocked<RetrievalService>;

  const mockResults: RetrievalResult[] = [
    {
      chunkId: 'chunk-1',
      documentId: 'doc-1',
      content: 'Sample legal context content',
      similarity: 0.91,
    },
  ];

  beforeEach(async () => {
    const mockService = {
      retrieveRelevantChunks: jest.fn().mockResolvedValue(mockResults),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RetrievalController],
      providers: [{ provide: RetrievalService, useValue: mockService }],
    }).compile();

    controller = module.get<RetrievalController>(RetrievalController);
    service = module.get(RetrievalService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('POST /retrieval/search', () => {
    it('should delegate query and search dto options to RetrievalService', async () => {
      const dto = { query: 'Explain negligence', topK: 5, threshold: 0.7 };
      const response = await controller.search(dto);

      expect(service.retrieveRelevantChunks).toHaveBeenCalledWith('Explain negligence', dto);
      expect(response).toEqual(mockResults);
    });
  });
});
