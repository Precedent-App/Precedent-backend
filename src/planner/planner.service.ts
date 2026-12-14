import { Injectable, InternalServerErrorException, NotFoundException, Inject } from '@nestjs/common';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
import { CreateExamDto, UpdateExamDto, ExamStatus } from './dto/exam.dto';
import { CreateTaskDto, UpdateTaskDto, TaskStatus } from './dto/task.dto';

export interface Course { id: string; userId: string; title: string; code?: string; color?: string; createdAt: string; }
export interface Exam { id: string; userId: string; title: string; courseId?: string; date: string; status: ExamStatus; createdAt: string; }
export interface Task { id: string; userId: string; title: string; courseId?: string; dueDate?: string; status: TaskStatus; createdAt: string; }

@Injectable()
export class PlannerService {
  constructor(@Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient) {}

  private fail(message: string): never { throw new InternalServerErrorException(message); }
  private async assertCourseOwnership(userId: string, courseId?: string) {
    if (!courseId) return;
    const { data, error } = await this.supabase.from('study_courses').select('id').eq('id', courseId).eq('user_id', userId).maybeSingle();
    if (error) this.fail(`Could not verify course ownership: ${error.message}`);
    if (!data) throw new NotFoundException(`Course with ID "${courseId}" not found.`);
  }
  private course(row: any): Course { return { id: row.id, userId: row.user_id, title: row.title, code: row.code ?? undefined, color: row.color ?? undefined, createdAt: row.created_at }; }
  private exam(row: any): Exam { return { id: row.id, userId: row.user_id, title: row.title, courseId: row.course_id ?? undefined, date: row.exam_date, status: row.status, createdAt: row.created_at }; }
  private task(row: any): Task { return { id: row.id, userId: row.user_id, title: row.title, courseId: row.course_id ?? undefined, dueDate: row.due_date ?? undefined, status: row.status, createdAt: row.created_at }; }

  async getCourses(userId: string): Promise<Course[]> {
    const { data, error } = await this.supabase.from('study_courses').select('*').eq('user_id', userId).order('created_at');
    if (error) return this.fail(`Could not load courses: ${error.message}`);
    return (data ?? []).map((row) => this.course(row));
  }
  async createCourse(userId: string, dto: CreateCourseDto): Promise<Course> {
    const { data, error } = await this.supabase.from('study_courses').insert({ user_id: userId, title: dto.title, code: dto.code, color: dto.color }).select('*').single();
    if (error) return this.fail(`Could not create course: ${error.message}`);
    return this.course(data);
  }
  async updateCourse(userId: string, id: string, dto: UpdateCourseDto): Promise<Course> {
    const { data, error } = await this.supabase.from('study_courses').update({ title: dto.title, code: dto.code, color: dto.color }).eq('id', id).eq('user_id', userId).select('*').maybeSingle();
    if (error) return this.fail(`Could not update course: ${error.message}`);
    if (!data) throw new NotFoundException(`Course with ID "${id}" not found.`);
    return this.course(data);
  }
  async deleteCourse(userId: string, id: string): Promise<{ message: string }> {
    const { data, error } = await this.supabase.from('study_courses').delete().eq('id', id).eq('user_id', userId).select('id').maybeSingle();
    if (error) return this.fail(`Could not delete course: ${error.message}`);
    if (!data) throw new NotFoundException(`Course with ID "${id}" not found.`);
    return { message: 'Course deleted successfully.' };
  }

  async getExams(userId: string): Promise<Exam[]> {
    const { data, error } = await this.supabase.from('study_exams').select('*').eq('user_id', userId).order('exam_date');
    if (error) return this.fail(`Could not load exams: ${error.message}`);
    return (data ?? []).map((row) => this.exam(row));
  }
  async createExam(userId: string, dto: CreateExamDto): Promise<Exam> {
    await this.assertCourseOwnership(userId, dto.courseId);
    const { data, error } = await this.supabase.from('study_exams').insert({ user_id: userId, title: dto.title, course_id: dto.courseId, exam_date: dto.date, status: dto.status ?? ExamStatus.SCHEDULED }).select('*').single();
    if (error) return this.fail(`Could not create exam: ${error.message}`);
    return this.exam(data);
  }
  async updateExam(userId: string, id: string, dto: UpdateExamDto): Promise<Exam> {
    const { data, error } = await this.supabase.from('study_exams').update({ title: dto.title, exam_date: dto.date, status: dto.status }).eq('id', id).eq('user_id', userId).select('*').maybeSingle();
    if (error) return this.fail(`Could not update exam: ${error.message}`);
    if (!data) throw new NotFoundException(`Exam with ID "${id}" not found.`);
    return this.exam(data);
  }
  async deleteExam(userId: string, id: string): Promise<{ message: string }> {
    const { data, error } = await this.supabase.from('study_exams').delete().eq('id', id).eq('user_id', userId).select('id').maybeSingle();
    if (error) return this.fail(`Could not delete exam: ${error.message}`);
    if (!data) throw new NotFoundException(`Exam with ID "${id}" not found.`);
    return { message: 'Exam deleted successfully.' };
  }

  async getTasks(userId: string): Promise<Task[]> {
    const { data, error } = await this.supabase.from('study_tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false });
    if (error) return this.fail(`Could not load tasks: ${error.message}`);
    return (data ?? []).map((row) => this.task(row));
  }
  async createTask(userId: string, dto: CreateTaskDto): Promise<Task> {
    await this.assertCourseOwnership(userId, dto.courseId);
    const { data, error } = await this.supabase.from('study_tasks').insert({ user_id: userId, title: dto.title, course_id: dto.courseId, due_date: dto.dueDate, status: dto.status ?? TaskStatus.SCHEDULED }).select('*').single();
    if (error) return this.fail(`Could not create task: ${error.message}`);
    return this.task(data);
  }
  async updateTask(userId: string, id: string, dto: UpdateTaskDto): Promise<Task> {
    const { data, error } = await this.supabase.from('study_tasks').update({ title: dto.title, due_date: dto.dueDate, status: dto.status }).eq('id', id).eq('user_id', userId).select('*').maybeSingle();
    if (error) return this.fail(`Could not update task: ${error.message}`);
    if (!data) throw new NotFoundException(`Task with ID "${id}" not found.`);
    return this.task(data);
  }
  async deleteTask(userId: string, id: string): Promise<{ message: string }> {
    const { data, error } = await this.supabase.from('study_tasks').delete().eq('id', id).eq('user_id', userId).select('id').maybeSingle();
    if (error) return this.fail(`Could not delete task: ${error.message}`);
    if (!data) throw new NotFoundException(`Task with ID "${id}" not found.`);
    return { message: 'Task deleted successfully.' };
  }

  async getStudyProgressPercentage(userId: string): Promise<number> {
    const { data, error } = await this.supabase.from('study_tasks').select('status').eq('user_id', userId);
    if (error) return this.fail(`Could not calculate study progress: ${error.message}`);
    if (!data?.length) return 0;
    return Math.round((data.filter((task) => task.status === TaskStatus.COMPLETED).length / data.length) * 100);
  }
  async getNextUpcomingExam(userId: string): Promise<Exam | null> {
    const { data, error } = await this.supabase.from('study_exams').select('*').eq('user_id', userId).eq('status', ExamStatus.SCHEDULED).gte('exam_date', new Date().toISOString()).order('exam_date').limit(1).maybeSingle();
    if (error) return this.fail(`Could not load next exam: ${error.message}`);
    return data ? this.exam(data) : null;
  }
}
