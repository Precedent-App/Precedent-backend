import { Test, TestingModule } from '@nestjs/testing';
import { RetrievalController } from './retrieval.controller';
import { RetrievalService } from './retrieval.service';

describe('RetrievalController', () => {
  let controller: RetrievalController;
  let service: RetrievalService;

  const mockRetrievalService = {
    retrieveContext: jest.fn().mockResolvedValue(['chunk 1', 'chunk 2']),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RetrievalController],
      providers: [
        {
          provide: RetrievalService,
          useValue: mockRetrievalService,
        },
      ],
    }).compile();

    controller = module.get<RetrievalController>(RetrievalController);
    service = module.get<RetrievalService>(RetrievalService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('search', () => {
    it('should delegate search query and documentIds to retrievalService', async () => {
      const result = await controller.search('summary judgment', ['doc-1']);

      expect(service.retrieveContext).toHaveBeenCalledWith('summary judgment', ['doc-1']);
      expect(result).toEqual(['chunk 1', 'chunk 2']);
    });
  });
});
