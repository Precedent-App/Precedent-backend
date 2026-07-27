import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateConversationDto {
  @ApiPropertyOptional({ example: 'Contract Review Session' })
  title?: string;
}

export class RenameConversationDto {
  @ApiProperty({ example: 'Updated Title' })
  title!: string;
}

export class CreateMessageDto {
  @ApiProperty({ example: 'What are the key clauses in this contract?' })
  content!: string;

  @ApiProperty({ example: 'user', enum: ['user', 'assistant'] })
  role!: 'user' | 'assistant';
}
