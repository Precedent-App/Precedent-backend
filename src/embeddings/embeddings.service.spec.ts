import { Test, TestingModule } from '@nestjs/testing';
import { EmbeddingService } from './embeddings.service';
import { AiService } from '../ai/ai.service';
import { InMemoryVectorRepository } from './storage/in-memory-vector.repository';
import { EmbeddingMetadata } from './interfaces/embedding-metadata.interface';

describe('EmbeddingService', () => {
  let service: EmbeddingService;
  let aiService: jest.Mocked<AiService>;
  let vectorRepository: InMemoryVectorRepository;

  beforeEach(async () => {
    const mockAiService = {
      generateEmbeddings: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmbeddingService,
        InMemoryVectorRepository,
        {
          provide: AiService,
          useValue: mockAiService,
        },
      ],
    }).compile();

    service = module.get<EmbeddingService>(EmbeddingService);
    aiService = module.get(AiService);
    vectorRepository = module.get<InMemoryVectorRepository>(InMemoryVectorRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('generateEmbedding', () => {
    it('should generate a vector embedding for a given text string', async () => {
      const mockVector = new Array(1536).fill(0.1);
      aiService.generateEmbeddings.mockResolvedValue([mockVector]);

      const text = 'Sample legal document text snippet for vector generation.';
      const result = await service.generateEmbedding(text);

      expect(result).toBeDefined();
      expect(result).toHaveLength(1536);
      expect(result).toEqual(mockVector);
      expect(aiService.generateEmbeddings).toHaveBeenCalledWith([text], undefined);
    });

    it('should pass model option when provided', async () => {
      const mockVector = [0.1, 0.2, 0.3];
      aiService.generateEmbeddings.mockResolvedValue([mockVector]);

      const result = await service.generateEmbedding('test text', {
        model: 'custom-embedding-model',
      });

      expect(result).toEqual(mockVector);
      expect(aiService.generateEmbeddings).toHaveBeenCalledWith(
        ['test text'],
        'custom-embedding-model',
      );
    });

    it('should throw an error if input text is empty or whitespace', async () => {
      await expect(service.generateEmbedding('')).rejects.toThrow(
        'EmbeddingService.generateEmbedding: input text cannot be empty.',
      );
      await expect(service.generateEmbedding('   ')).rejects.toThrow(
        'EmbeddingService.generateEmbedding: input text cannot be empty.',
      );
      expect(aiService.generateEmbeddings).not.toHaveBeenCalled();
    });

    it('should retry transient failures with exponential backoff and succeed', async () => {
      const mockVector = [0.5, 0.6, 0.7];
      aiService.generateEmbeddings
        .mockRejectedValueOnce(new Error('Rate limit 429'))
        .mockRejectedValueOnce(new Error('Network timeout'))
        .mockResolvedValueOnce([mockVector]);

      const result = await service.generateEmbedding('retry test text');

      expect(result).toEqual(mockVector);
      expect(aiService.generateEmbeddings).toHaveBeenCalledTimes(3);
    });

    it('should throw error after exhausting max retries', async () => {
      aiService.generateEmbeddings.mockRejectedValue(new Error('Persistent API Error'));

      await expect(service.generateEmbedding('fail text')).rejects.toThrow(
        'Persistent API Error',
      );
      expect(aiService.generateEmbeddings).toHaveBeenCalledTimes(4); // initial + 3 retries
    });
  });

  describe('generateBatchEmbeddings', () => {
    it('should return empty array when texts array is empty', async () => {
      const result = await service.generateBatchEmbeddings([]);
      expect(result).toEqual([]);
      expect(aiService.generateEmbeddings).not.toHaveBeenCalled();
    });

    it('should generate embeddings for batch of text strings', async () => {
      const texts = ['Chunk 1', 'Chunk 2', 'Chunk 3'];
      const mockVectors = [
        [0.1, 0.1],
        [0.2, 0.2],
        [0.3, 0.3],
      ];

      aiService.generateEmbeddings.mockResolvedValue(mockVectors);

      const results = await service.generateBatchEmbeddings(texts);

      expect(results).toHaveLength(3);
      expect(results).toEqual(mockVectors);
      expect(aiService.generateEmbeddings).toHaveBeenCalledWith(texts, undefined);
    });

    it('should chunk inputs into sub-batches when total items exceed batchSize', async () => {
      const texts = ['Text 1', 'Text 2', 'Text 3', 'Text 4', 'Text 5'];
      aiService.generateEmbeddings
        .mockResolvedValueOnce([
          [1, 1],
          [2, 2],
        ])
        .mockResolvedValueOnce([
          [3, 3],
          [4, 4],
        ])
        .mockResolvedValueOnce([[5, 5]]);

      const results = await service.generateBatchEmbeddings(texts, { batchSize: 2 });

      expect(results).toHaveLength(5);
      expect(results).toEqual([
        [1, 1],
        [2, 2],
        [3, 3],
        [4, 4],
        [5, 5],
      ]);
      expect(aiService.generateEmbeddings).toHaveBeenCalledTimes(3);
    });
  });

  describe('InMemoryVectorRepository', () => {
    it('should store and retrieve vectors by chunkId without raw text duplication', async () => {
      const chunkId = 'chunk-123';
      const vector = [0.1, 0.2, 0.3];
      const metadata: EmbeddingMetadata = {
        documentId: 'doc-999',
        chunkIndex: 0,
        source: 'document',
        uploadedBy: 'user-1',
      };

      await vectorRepository.saveVector(chunkId, vector, metadata);
      const retrieved = await vectorRepository.getVectorByChunkId(chunkId);

      expect(retrieved).not.toBeNull();
      expect(retrieved?.chunkId).toBe(chunkId);
      expect(retrieved?.vector).toEqual(vector);
      expect(retrieved?.metadata).toEqual(metadata);
    });

    it('should store batch of vectors', async () => {
      const items = [
        { chunkId: 'c1', vector: [1, 0] },
        { chunkId: 'c2', vector: [0, 1] },
      ];

      await vectorRepository.saveVectorBatch(items);
      expect(vectorRepository.size()).toBe(2);

      const c1 = await vectorRepository.getVectorByChunkId('c1');
      expect(c1?.vector).toEqual([1, 0]);
    });
  });
});
