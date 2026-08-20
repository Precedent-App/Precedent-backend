import { Test, TestingModule } from '@nestjs/testing';
import { DocumentsService } from './documents.service';
import { StorageService } from '../storage/storage.service';
import { StorageBucket } from '../storage/enums/storage-bucket.enum';
import { NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QueueService } from '../queue/queue.service';

describe('DocumentsService', () => {
  let service: DocumentsService;
  let storageService: StorageService;

  const mockStorageService = {
    generatePath: jest.fn().mockReturnValue('mocked-path.pdf'),
    upload: jest.fn().mockResolvedValue('mocked-path.pdf'),
    getSignedDownloadUrl: jest.fn().mockResolvedValue('https://signed-url.com'),
  };

  const mockQueueService = {
    addDocumentProcessingJob: jest.fn().mockResolvedValue('job-123'),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const mockConfigService = {
      get: jest.fn((key: string) => {
        if (key === 'supabase.url') return 'https://mock.supabase.co';
        if (key === 'supabase.serviceRoleKey') return 'mock-key';
        return undefined;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DocumentsService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: StorageService,
          useValue: mockStorageService,
        },
        {
          provide: QueueService,
          useValue: mockQueueService,
        },
      ],
    }).compile();

    service = module.get<DocumentsService>(DocumentsService);
    storageService = module.get<StorageService>(StorageService);

    jest.spyOn(service['supabase'], 'from').mockReturnValue({
      insert: jest.fn().mockReturnValue({
        select: jest.fn().mockResolvedValue({ data: [{}], error: null }),
      }),
    } as any);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('uploadDocument', () => {
    it('should generate path, upload, save, and return document record', async () => {
      const mockFile = {
        originalname: 'test.pdf',
        buffer: Buffer.from('test buffer'),
        mimetype: 'application/pdf',
      } as Express.Multer.File;

      const result = await service.uploadDocument(mockFile, 'user-123');

      expect(storageService.generatePath).toHaveBeenCalledWith(
        StorageBucket.RAW_DOCUMENTS,
        'test.pdf',
        'user-123',
      );
      expect(storageService.upload).toHaveBeenCalledWith(
        StorageBucket.RAW_DOCUMENTS,
        'mocked-path.pdf',
        mockFile.buffer,
        'application/pdf',
      );
      expect(result).toBeDefined();
      expect(result.name).toBe('test.pdf');
      expect(result.path).toBe('mocked-path.pdf');
      expect(result.id).toBeDefined();
    });
  });

  describe('getDocumentDownloadUrl', () => {
    it('should return signed download URL if document exists', async () => {
      const mockFile = {
        originalname: 'test.pdf',
        buffer: Buffer.from('test buffer'),
        mimetype: 'application/pdf',
      } as Express.Multer.File;

      const doc = await service.uploadDocument(mockFile, 'user-123');
      const url = await service.getDocumentDownloadUrl(doc.id, 'user-123');

      expect(storageService.getSignedDownloadUrl).toHaveBeenCalledWith(
        StorageBucket.RAW_DOCUMENTS,
        'mocked-path.pdf',
      );
      expect(url).toBe('https://signed-url.com');
    });

    it('should throw NotFoundException if document does not exist', async () => {
      await expect(
        service.getDocumentDownloadUrl('non-existent-id', 'user-123'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
