import { Test, TestingModule } from '@nestjs/testing';
import { HealthService } from './health.service';
import { StorageService } from '../storage/storage.service';
import { StorageBucket } from '../storage/enums/storage-bucket.enum';

describe('HealthService', () => {
  let service: HealthService;
  let storageService: StorageService;

  const mockStorageService = {
    exists: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthService,
        {
          provide: StorageService,
          useValue: mockStorageService,
        },
      ],
    }).compile();

    service = module.get<HealthService>(HealthService);
    storageService = module.get<StorageService>(StorageService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getStatus', () => {
    it('should return status "ok" when storage check succeeds', async () => {
      mockStorageService.exists.mockResolvedValue(true);

      const result = await service.getStatus();

      expect(storageService.exists).toHaveBeenCalledWith(
        StorageBucket.RAW_DOCUMENTS,
        '.healthcheck',
      );
      expect(result.status).toBe('ok');
      expect(result.details.storage.status).toBe('up');
      expect(result.details.database.status).toBe('up');
      expect(result.details.redis.status).toBe('up');
      expect(result.timestamp).toBeDefined();
    });

    it('should return status "error" when storage check fails/throws', async () => {
      mockStorageService.exists.mockRejectedValue(new Error('Storage unreachable'));

      const result = await service.getStatus();

      expect(result.status).toBe('error');
      expect(result.details.storage.status).toBe('down');
    });
  });
});
