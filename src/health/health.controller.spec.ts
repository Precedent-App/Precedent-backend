import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let controller: HealthController;
  let service: HealthService;

  const mockHealthService = {
    getStatus: jest.fn().mockResolvedValue({
      status: 'ok',
      timestamp: '2026-08-01T00:00:00.000Z',
      details: {
        database: { status: 'up' },
        redis: { status: 'up' },
        storage: { status: 'up' },
      },
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthService,
          useValue: mockHealthService,
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    service = module.get<HealthService>(HealthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getStatus', () => {
    it('should delegate getStatus call to healthService', async () => {
      const result = await controller.getStatus();

      expect(service.getStatus).toHaveBeenCalled();
      expect(result).toEqual({
        status: 'ok',
        timestamp: '2026-08-01T00:00:00.000Z',
        details: {
          database: { status: 'up' },
          redis: { status: 'up' },
          storage: { status: 'up' },
        },
      });
    });
  });
});
