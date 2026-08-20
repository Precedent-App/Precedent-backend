import { Test, TestingModule } from '@nestjs/testing';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

describe('DashboardController', () => {
  let controller: DashboardController;
  let service: DashboardService;

  const mockDashboardService = {
    getSnapshot: jest.fn().mockResolvedValue({
      userGreeting: 'Hello, Dan',
      summariesCount: 5,
      progressPercentage: 80,
      nextExam: null,
      isPremium: true,
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [
        { provide: DashboardService, useValue: mockDashboardService },
      ],
    }).compile();

    controller = module.get<DashboardController>(DashboardController);
    service = module.get<DashboardService>(DashboardService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getSnapshot', () => {
    it('should delegate getSnapshot to dashboardService using req.user', async () => {
      const req = { user: { id: 'user-1' } };
      const snapshot = await controller.getSnapshot(req);

      expect(service.getSnapshot).toHaveBeenCalledWith('user-1');
      expect(snapshot).toEqual({
        userGreeting: 'Hello, Dan',
        summariesCount: 5,
        progressPercentage: 80,
        nextExam: null,
        isPremium: true,
      });
    });
  });
});
