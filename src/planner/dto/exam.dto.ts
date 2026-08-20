import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';

export enum ExamStatus {
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export class CreateExamDto {
  @ApiProperty({ example: 'Criminal Law Final Exam', description: 'Exam title' })
  @IsNotEmpty()
  @IsString()
  title!: string;

  @ApiPropertyOptional({ example: 'course-1', description: 'Course ID reference' })
  @IsOptional()
  @IsString()
  courseId?: string;

  @ApiProperty({ example: '2026-09-15T09:00:00.000Z', description: 'Exam date & time' })
  @IsNotEmpty()
  @IsDateString()
  date!: string;

  @ApiPropertyOptional({ enum: ExamStatus, example: ExamStatus.SCHEDULED, description: 'Exam status' })
  @IsOptional()
  @IsEnum(ExamStatus)
  status?: ExamStatus;
}

export class UpdateExamDto {
  @ApiPropertyOptional({ example: 'Criminal Law Final Exam (Rescheduled)', description: 'Updated title' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ example: '2026-09-20T09:00:00.000Z', description: 'Updated date' })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional({ enum: ExamStatus, example: ExamStatus.COMPLETED, description: 'Updated status' })
  @IsOptional()
  @IsEnum(ExamStatus)
  status?: ExamStatus;
}
