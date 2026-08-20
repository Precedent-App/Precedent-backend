import { Test, TestingModule } from '@nestjs/testing';
import { DashboardService } from './dashboard.service';
import { UsersService } from '../users/users.service';
import { SummariesService } from '../summaries/summaries.service';
import { PlannerService } from '../planner/planner.service';

describe('DashboardService', () => {
  let service: DashboardService;
  let usersService: UsersService;
  let summariesService: SummariesService;
  let plannerService: PlannerService;

  const mockUsersService = {
    getProfile: jest.fn().mockResolvedValue({ id: 'user-1', fullName: 'Dan Abel' }),
  };

  const mockSummariesService = {
    getSummariesCount: jest.fn().mockResolvedValue(5),
  };

  const mockPlannerService = {
    getStudyProgressPercentage: jest.fn().mockResolvedValue(80),
    getNextUpcomingExam: jest.fn().mockResolvedValue({ title: 'Criminal Law Exam', date: '2026-09-15' }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: SummariesService, useValue: mockSummariesService },
        { provide: PlannerService, useValue: mockPlannerService },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
    usersService = module.get<UsersService>(UsersService);
    summariesService = module.get<SummariesService>(SummariesService);
    plannerService = module.get<PlannerService>(PlannerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getSnapshot', () => {
    it('should aggregate snapshot correctly from injected services', async () => {
      const snapshot = await service.getSnapshot('user-1');

      expect(usersService.getProfile).toHaveBeenCalledWith('user-1');
      expect(summariesService.getSummariesCount).toHaveBeenCalledWith('user-1');
      expect(plannerService.getStudyProgressPercentage).toHaveBeenCalledWith('user-1');
      expect(plannerService.getNextUpcomingExam).toHaveBeenCalledWith('user-1');

      expect(snapshot).toEqual({
        userGreeting: 'Hello, Dan',
        summariesCount: 5,
        progressPercentage: 80,
        nextExam: { title: 'Criminal Law Exam', date: '2026-09-15' },
        isPremium: true,
      });
    });
  });
});
