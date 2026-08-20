import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateCourseDto {
  @ApiProperty({ example: 'Criminal Law', description: 'Course title' })
  @IsNotEmpty()
  @IsString()
  title!: string;

  @ApiPropertyOptional({ example: 'PCL 301', description: 'Course code' })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({ example: '#4F46E5', description: 'Display color' })
  @IsOptional()
  @IsString()
  color?: string;
}

export class UpdateCourseDto {
  @ApiPropertyOptional({ example: 'Advanced Criminal Law', description: 'Updated title' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ example: 'PCL 302', description: 'Updated code' })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({ example: '#4F46E5', description: 'Updated color' })
  @IsOptional()
  @IsString()
  color?: string;
}
