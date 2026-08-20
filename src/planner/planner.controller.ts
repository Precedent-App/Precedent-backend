import { Controller, Get, Post, Patch, Delete, Body, Param, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PlannerService, Course, Exam, Task } from './planner.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
import { CreateExamDto, UpdateExamDto } from './dto/exam.dto';
import { CreateTaskDto, UpdateTaskDto } from './dto/task.dto';

@ApiTags('Client - Study Planner')
@ApiBearerAuth()
@Controller('planner')
export class PlannerController {
  constructor(private readonly plannerService: PlannerService) {}

  // COURSES
  @Get('courses')
  @ApiOperation({ summary: 'List all courses for current user' })
  async getCourses(@Req() req: any): Promise<Course[]> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.plannerService.getCourses(userId);
  }

  @Post('courses')
  @ApiOperation({ summary: 'Create a new course' })
  async createCourse(@Req() req: any, @Body() dto: CreateCourseDto): Promise<Course> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.plannerService.createCourse(userId, dto);
  }

  @Patch('courses/:id')
  @ApiOperation({ summary: 'Update a course' })
  async updateCourse(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateCourseDto): Promise<Course> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.plannerService.updateCourse(userId, id, dto);
  }

  @Delete('courses/:id')
  @ApiOperation({ summary: 'Delete a course' })
  async deleteCourse(@Req() req: any, @Param('id') id: string): Promise<{ message: string }> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.plannerService.deleteCourse(userId, id);
  }

  // EXAMS
  @Get('exams')
  @ApiOperation({ summary: 'List all upcoming exams for current user' })
  async getExams(@Req() req: any): Promise<Exam[]> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.plannerService.getExams(userId);
  }

  @Post('exams')
  @ApiOperation({ summary: 'Add a new exam schedule' })
  async createExam(@Req() req: any, @Body() dto: CreateExamDto): Promise<Exam> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.plannerService.createExam(userId, dto);
  }

  @Patch('exams/:id')
  @ApiOperation({ summary: 'Update exam details or status (e.g. COMPLETED)' })
  async updateExam(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateExamDto): Promise<Exam> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.plannerService.updateExam(userId, id, dto);
  }

  @Delete('exams/:id')
  @ApiOperation({ summary: 'Delete an exam schedule' })
  async deleteExam(@Req() req: any, @Param('id') id: string): Promise<{ message: string }> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.plannerService.deleteExam(userId, id);
  }

  // TASKS
  @Get('tasks')
  @ApiOperation({ summary: 'List all study tasks for current user' })
  async getTasks(@Req() req: any): Promise<Task[]> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.plannerService.getTasks(userId);
  }

  @Post('tasks')
  @ApiOperation({ summary: 'Create a new study task' })
  async createTask(@Req() req: any, @Body() dto: CreateTaskDto): Promise<Task> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.plannerService.createTask(userId, dto);
  }

  @Patch('tasks/:id')
  @ApiOperation({ summary: 'Update task details or status (e.g. COMPLETED)' })
  async updateTask(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateTaskDto): Promise<Task> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.plannerService.updateTask(userId, id, dto);
  }

  @Delete('tasks/:id')
  @ApiOperation({ summary: 'Delete a study task' })
  async deleteTask(@Req() req: any, @Param('id') id: string): Promise<{ message: string }> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.plannerService.deleteTask(userId, id);
  }
}
