import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class GenerateTextSummaryDto {
  @ApiProperty({
    example: 'IN THE SUPREME COURT OF NIGERIA... [Full Judgment Text]',
    description: 'Raw legal text or judgment to summarize (up to 50,000 characters)',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(50000, {
    message: 'Raw text exceeds the maximum limit of 50,000 characters.',
  })
  text!: string;

  @ApiPropertyOptional({
    example: 'R v Brown [1993] 2 AC 212',
    description: 'Optional legal case citation or document title',
  })
  title?: string;
}
