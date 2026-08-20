import { Test, TestingModule } from '@nestjs/testing';
import { PlannerController } from './planner.controller';
import { PlannerService } from './planner.service';

describe('PlannerController', () => {
  let controller: PlannerController;
  let service: PlannerService;

  const mockPlannerService = {
    getCourses: jest.fn().mockResolvedValue([]),
    createCourse: jest.fn().mockResolvedValue({ id: 'course-1' }),
    updateCourse: jest.fn().mockResolvedValue({ id: 'course-1' }),
    deleteCourse: jest.fn().mockResolvedValue({ message: 'Deleted' }),
    getExams: jest.fn().mockResolvedValue([]),
    createExam: jest.fn().mockResolvedValue({ id: 'exam-1' }),
    updateExam: jest.fn().mockResolvedValue({ id: 'exam-1' }),
    deleteExam: jest.fn().mockResolvedValue({ message: 'Deleted' }),
    getTasks: jest.fn().mockResolvedValue([]),
    createTask: jest.fn().mockResolvedValue({ id: 'task-1' }),
    updateTask: jest.fn().mockResolvedValue({ id: 'task-1' }),
    deleteTask: jest.fn().mockResolvedValue({ message: 'Deleted' }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlannerController],
      providers: [
        {
          provide: PlannerService,
          useValue: mockPlannerService,
        },
      ],
    }).compile();

    controller = module.get<PlannerController>(PlannerController);
    service = module.get<PlannerService>(PlannerService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getCourses', () => {
    it('should delegate to service.getCourses', async () => {
      const req = { user: { id: 'user-1' } };
      await controller.getCourses(req);
      expect(service.getCourses).toHaveBeenCalledWith('user-1');
    });
  });

  describe('getExams', () => {
    it('should delegate to service.getExams', async () => {
      const req = { user: { id: 'user-1' } };
      await controller.getExams(req);
      expect(service.getExams).toHaveBeenCalledWith('user-1');
    });
  });

  describe('getTasks', () => {
    it('should delegate to service.getTasks', async () => {
      const req = { user: { id: 'user-1' } };
      await controller.getTasks(req);
      expect(service.getTasks).toHaveBeenCalledWith('user-1');
    });
  });
});
