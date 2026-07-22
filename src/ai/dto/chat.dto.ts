import { ApiProperty } from '@nestjs/swagger';

export class ChatRequestDto {
  @ApiProperty({
    description: 'The prompt or question you want to ask the AI',
    example: 'How many r\'s are in the word strawberry?',
  })
  prompt: string;
}
