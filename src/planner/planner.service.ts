import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
import { CreateExamDto, UpdateExamDto, ExamStatus } from './dto/exam.dto';
import { CreateTaskDto, UpdateTaskDto, TaskStatus } from './dto/task.dto';

export interface Course {
  id: string;
  userId: string;
  title: string;
  code?: string;
  color?: string;
  createdAt: string;
}

export interface Exam {
  id: string;
  userId: string;
  title: string;
  courseId?: string;
  date: string;
  status: ExamStatus;
  createdAt: string;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  courseId?: string;
  dueDate?: string;
  status: TaskStatus;
  createdAt: string;
}

@Injectable()
export class PlannerService {
  private courses: Course[] = [
    { id: 'course-1', userId: 'user-default', title: 'Criminal Law', code: 'PCL 301', color: '#4F46E5', createdAt: new Date().toISOString() },
    { id: 'course-2', userId: 'user-default', title: 'Equity & Trusts', code: 'PET 302', color: '#10B981', createdAt: new Date().toISOString() },
  ];

  private exams: Exam[] = [
    { id: 'exam-1', userId: 'user-default', title: 'Criminal Law Case Analysis Exam', courseId: 'course-1', date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), status: ExamStatus.SCHEDULED, createdAt: new Date().toISOString() },
    { id: 'exam-2', userId: 'user-default', title: 'Equity Mid-Semester Quiz', courseId: 'course-2', date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), status: ExamStatus.SCHEDULED, createdAt: new Date().toISOString() },
  ];

  private tasks: Task[] = [
    { id: 'task-1', userId: 'user-default', title: 'Complete Criminal Law Essay Draft', courseId: 'course-1', dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), status: TaskStatus.SCHEDULED, createdAt: new Date().toISOString() },
    { id: 'task-2', userId: 'user-default', title: 'Review Week 7 Seminar Notes', courseId: 'course-2', dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), status: TaskStatus.COMPLETED, createdAt: new Date().toISOString() },
  ];

  // COURSES
  async getCourses(userId: string): Promise<Course[]> {
    return this.courses.filter((c) => c.userId === userId || c.userId === 'user-default');
  }

  async createCourse(userId: string, dto: CreateCourseDto): Promise<Course> {
    const course: Course = {
      id: `course-${Date.now()}`,
      userId,
      ...dto,
      createdAt: new Date().toISOString(),
    };
    this.courses.push(course);
    return course;
  }

  async updateCourse(userId: string, courseId: string, dto: UpdateCourseDto): Promise<Course> {
    const index = this.courses.findIndex((c) => c.id === courseId && (c.userId === userId || c.userId === 'user-default'));
    if (index === -1) throw new NotFoundException(`Course with ID "${courseId}" not found.`);
    this.courses[index] = { ...this.courses[index], ...dto };
    return this.courses[index];
  }

  async deleteCourse(userId: string, courseId: string): Promise<{ message: string }> {
    const initialLen = this.courses.length;
    this.courses = this.courses.filter((c) => !(c.id === courseId && (c.userId === userId || c.userId === 'user-default')));
    if (this.courses.length === initialLen) throw new NotFoundException(`Course with ID "${courseId}" not found.`);
    return { message: 'Course deleted successfully.' };
  }

  // EXAMS
  async getExams(userId: string): Promise<Exam[]> {
    return this.exams.filter((e) => e.userId === userId || e.userId === 'user-default');
  }

  async createExam(userId: string, dto: CreateExamDto): Promise<Exam> {
    const exam: Exam = {
      id: `exam-${Date.now()}`,
      userId,
      title: dto.title,
      courseId: dto.courseId,
      date: dto.date,
      status: dto.status || ExamStatus.SCHEDULED,
      createdAt: new Date().toISOString(),
    };
    this.exams.push(exam);
    return exam;
  }

  async updateExam(userId: string, examId: string, dto: UpdateExamDto): Promise<Exam> {
    const index = this.exams.findIndex((e) => e.id === examId && (e.userId === userId || e.userId === 'user-default'));
    if (index === -1) throw new NotFoundException(`Exam with ID "${examId}" not found.`);
    this.exams[index] = { ...this.exams[index], ...dto };
    return this.exams[index];
  }

  async deleteExam(userId: string, examId: string): Promise<{ message: string }> {
    const initialLen = this.exams.length;
    this.exams = this.exams.filter((e) => !(e.id === examId && (e.userId === userId || e.userId === 'user-default')));
    if (this.exams.length === initialLen) throw new NotFoundException(`Exam with ID "${examId}" not found.`);
    return { message: 'Exam deleted successfully.' };
  }

  // TASKS
  async getTasks(userId: string): Promise<Task[]> {
    return this.tasks.filter((t) => t.userId === userId || t.userId === 'user-default');
  }

  async createTask(userId: string, dto: CreateTaskDto): Promise<Task> {
    const task: Task = {
      id: `task-${Date.now()}`,
      userId,
      title: dto.title,
      courseId: dto.courseId,
      dueDate: dto.dueDate,
      status: dto.status || TaskStatus.SCHEDULED,
      createdAt: new Date().toISOString(),
    };
    this.tasks.push(task);
    return task;
  }

  async updateTask(userId: string, taskId: string, dto: UpdateTaskDto): Promise<Task> {
    const index = this.tasks.findIndex((t) => t.id === taskId && (t.userId === userId || t.userId === 'user-default'));
    if (index === -1) throw new NotFoundException(`Task with ID "${taskId}" not found.`);
    this.tasks[index] = { ...this.tasks[index], ...dto };
    return this.tasks[index];
  }

  async deleteTask(userId: string, taskId: string): Promise<{ message: string }> {
    const initialLen = this.tasks.length;
    this.tasks = this.tasks.filter((t) => !(t.id === taskId && (t.userId === userId || t.userId === 'user-default')));
    if (this.tasks.length === initialLen) throw new NotFoundException(`Task with ID "${taskId}" not found.`);
    return { message: 'Task deleted successfully.' };
  }

  // AGGREGATES FOR DASHBOARD
  async getStudyProgressPercentage(userId: string): Promise<number> {
    const userTasks = await this.getTasks(userId);
    if (userTasks.length === 0) return 0;
    const completed = userTasks.filter((t) => t.status === TaskStatus.COMPLETED).length;
    return Math.round((completed / userTasks.length) * 100);
  }

  async getNextUpcomingExam(userId: string): Promise<Exam | null> {
    const scheduledExams = (await this.getExams(userId)).filter(
      (e) => e.status === ExamStatus.SCHEDULED,
    );
    if (scheduledExams.length === 0) return null;
    scheduledExams.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    return scheduledExams[0];
  }
}
