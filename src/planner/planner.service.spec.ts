import { Test, TestingModule } from '@nestjs/testing';
import { PlannerService } from './planner.service';
import { ExamStatus } from './dto/exam.dto';
import { TaskStatus } from './dto/task.dto';
import { NotFoundException } from '@nestjs/common';

describe('PlannerService', () => {
  let service: PlannerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PlannerService],
    }).compile();

    service = module.get<PlannerService>(PlannerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Courses', () => {
    it('should list courses and allow creation', async () => {
      const initial = await service.getCourses('user-default');
      expect(initial.length).toBeGreaterThan(0);

      const created = await service.createCourse('user-default', { title: 'Tax Law' });
      expect(created.title).toBe('Tax Law');
    });
  });

  describe('Exams', () => {
    it('should create and update exam status to COMPLETED', async () => {
      const exam = await service.createExam('user-default', {
        title: 'Land Law Exam',
        date: new Date().toISOString(),
      });
      expect(exam.status).toBe(ExamStatus.SCHEDULED);

      const updated = await service.updateExam('user-default', exam.id, {
        status: ExamStatus.COMPLETED,
      });
      expect(updated.status).toBe(ExamStatus.COMPLETED);
    });
  });

  describe('Tasks', () => {
    it('should calculate study progress percentage', async () => {
      const progress = await service.getStudyProgressPercentage('user-default');
      expect(typeof progress).toBe('number');
    });
  });
});
