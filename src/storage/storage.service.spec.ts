import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { StorageService } from './storage.service';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { StorageBucket } from './enums/storage-bucket.enum';
import { StorageException } from './exceptions/storage.exception';

describe('StorageService', () => {
  let service: StorageService;
  let configService: ConfigService;

  const mockStorageFrom = {
    upload: jest.fn(),
    download: jest.fn(),
    remove: jest.fn(),
    list: jest.fn(),
    move: jest.fn(),
    copy: jest.fn(),
    createSignedUrl: jest.fn(),
  };

  const mockSupabaseClient = {
    storage: {
      from: jest.fn().mockReturnValue(mockStorageFrom),
    },
  };

  const mockConfigService = {
    get: jest.fn().mockImplementation((key: string) => {
      if (key === 'supabase.bucket') return 'raw-documents';
      return null;
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StorageService,
        {
          provide: SUPABASE_CLIENT,
          useValue: mockSupabaseClient,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<StorageService>(StorageService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('upload', () => {
    it('should upload file successfully and return the path', async () => {
      const mockBuffer = Buffer.from('test file');
      mockStorageFrom.upload.mockResolvedValue({
        data: { path: 'documents/test.pdf' },
        error: null,
      });

      const result = await service.upload(
        StorageBucket.RAW_DOCUMENTS,
        'documents/test.pdf',
        mockBuffer,
        'application/pdf',
      );

      expect(mockSupabaseClient.storage.from).toHaveBeenCalledWith(
        StorageBucket.RAW_DOCUMENTS,
      );
      expect(mockStorageFrom.upload).toHaveBeenCalledWith(
        'documents/test.pdf',
        mockBuffer,
        { contentType: 'application/pdf', upsert: true },
      );
      expect(result).toBe('documents/test.pdf');
    });

    it('should throw StorageException if Supabase returns an error', async () => {
      mockStorageFrom.upload.mockResolvedValue({
        data: null,
        error: new Error('Supabase error'),
      });

      await expect(
        service.upload(
          StorageBucket.RAW_DOCUMENTS,
          'documents/test.pdf',
          Buffer.from('test'),
          'application/pdf',
        ),
      ).rejects.toThrow(StorageException);
    });
  });

  describe('download', () => {
    it('should download file successfully and return a buffer', async () => {
      const mockArrayBuffer = new Uint8Array([1, 2, 3]).buffer;
      const mockBlob = {
        arrayBuffer: jest.fn().mockResolvedValue(mockArrayBuffer),
      };

      mockStorageFrom.download.mockResolvedValue({
        data: mockBlob,
        error: null,
      });

      const result = await service.download(
        StorageBucket.RAW_DOCUMENTS,
        'documents/test.pdf',
      );

      expect(mockStorageFrom.download).toHaveBeenCalledWith('documents/test.pdf');
      expect(result).toBeInstanceOf(Buffer);
      expect(result).toEqual(Buffer.from(mockArrayBuffer));
    });

    it('should throw StorageException on download error', async () => {
      mockStorageFrom.download.mockResolvedValue({
        data: null,
        error: new Error('Download failed'),
      });

      await expect(
        service.download(StorageBucket.RAW_DOCUMENTS, 'documents/test.pdf'),
      ).rejects.toThrow(StorageException);
    });
  });

  describe('delete', () => {
    it('should delete file successfully', async () => {
      mockStorageFrom.remove.mockResolvedValue({
        data: ['documents/test.pdf'],
        error: null,
      });

      await service.delete(StorageBucket.RAW_DOCUMENTS, 'documents/test.pdf');

      expect(mockStorageFrom.remove).toHaveBeenCalledWith(['documents/test.pdf']);
    });

    it('should throw StorageException on delete error', async () => {
      mockStorageFrom.remove.mockResolvedValue({
        data: null,
        error: new Error('Delete failed'),
      });

      await expect(
        service.delete(StorageBucket.RAW_DOCUMENTS, 'documents/test.pdf'),
      ).rejects.toThrow(StorageException);
    });
  });

  describe('exists', () => {
    it('should return true if file exists', async () => {
      mockStorageFrom.list.mockResolvedValue({
        data: [{ name: 'test.pdf' }],
        error: null,
      });

      const result = await service.exists(
        StorageBucket.RAW_DOCUMENTS,
        'documents/test.pdf',
      );

      expect(mockStorageFrom.list).toHaveBeenCalledWith('documents', {
        search: 'test.pdf',
      });
      expect(result).toBe(true);
    });

    it('should return false if file does not exist', async () => {
      mockStorageFrom.list.mockResolvedValue({
        data: [{ name: 'other.pdf' }],
        error: null,
      });

      const result = await service.exists(
        StorageBucket.RAW_DOCUMENTS,
        'documents/test.pdf',
      );

      expect(result).toBe(false);
    });

    it('should throw StorageException on list error', async () => {
      mockStorageFrom.list.mockResolvedValue({
        data: null,
        error: new Error('List failed'),
      });

      await expect(
        service.exists(StorageBucket.RAW_DOCUMENTS, 'documents/test.pdf'),
      ).rejects.toThrow(StorageException);
    });
  });

  describe('move', () => {
    it('should move file successfully', async () => {
      mockStorageFrom.move.mockResolvedValue({
        data: null,
        error: null,
      });

      await service.move(
        StorageBucket.RAW_DOCUMENTS,
        'src.pdf',
        'dest.pdf',
      );

      expect(mockStorageFrom.move).toHaveBeenCalledWith('src.pdf', 'dest.pdf');
    });

    it('should throw StorageException on move error', async () => {
      mockStorageFrom.move.mockResolvedValue({
        error: new Error('Move failed'),
      });

      await expect(
        service.move(StorageBucket.RAW_DOCUMENTS, 'src.pdf', 'dest.pdf'),
      ).rejects.toThrow(StorageException);
    });
  });

  describe('copy', () => {
    it('should copy file successfully', async () => {
      mockStorageFrom.copy.mockResolvedValue({
        data: null,
        error: null,
      });

      await service.copy(
        StorageBucket.RAW_DOCUMENTS,
        'src.pdf',
        'dest.pdf',
      );

      expect(mockStorageFrom.copy).toHaveBeenCalledWith('src.pdf', 'dest.pdf');
    });

    it('should throw StorageException on copy error', async () => {
      mockStorageFrom.copy.mockResolvedValue({
        error: new Error('Copy failed'),
      });

      await expect(
        service.copy(StorageBucket.RAW_DOCUMENTS, 'src.pdf', 'dest.pdf'),
      ).rejects.toThrow(StorageException);
    });
  });

  describe('getSignedDownloadUrl', () => {
    it('should return signed URL successfully', async () => {
      mockStorageFrom.createSignedUrl.mockResolvedValue({
        data: { signedUrl: 'https://supabase.com/signed-url' },
        error: null,
      });

      const result = await service.getSignedDownloadUrl(
        StorageBucket.RAW_DOCUMENTS,
        'documents/test.pdf',
        3600,
      );

      expect(mockStorageFrom.createSignedUrl).toHaveBeenCalledWith(
        'documents/test.pdf',
        3600,
      );
      expect(result).toBe('https://supabase.com/signed-url');
    });

    it('should throw StorageException on signed URL generation error', async () => {
      mockStorageFrom.createSignedUrl.mockResolvedValue({
        data: null,
        error: new Error('Signed URL failed'),
      });

      await expect(
        service.getSignedDownloadUrl(
          StorageBucket.RAW_DOCUMENTS,
          'documents/test.pdf',
        ),
      ).rejects.toThrow(StorageException);
    });
  });

  describe('generatePath', () => {
    it('should generate a path containing year, month, and unique file naming structure', () => {
      const originalFileName = 'My Judgment.pdf';
      const path = service.generatePath(
        StorageBucket.RAW_DOCUMENTS,
        originalFileName,
      );

      const now = new Date();
      const year = now.getFullYear().toString();
      const month = String(now.getMonth() + 1).padStart(2, '0');

      expect(path).toContain(year);
      expect(path).toContain(month);
      expect(path).toContain('My_Judgment.pdf');
      // Verify random UUID segment is generated and inserted (contains 36 chars uuid)
      const uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/;
      expect(path).toMatch(uuidRegex);
    });

    it('should include userId prefix if provided', () => {
      const path = service.generatePath(
        StorageBucket.RAW_DOCUMENTS,
        'test.pdf',
        'user-123',
      );
      expect(path.startsWith('users/user-123/')).toBe(true);
    });
  });
});
