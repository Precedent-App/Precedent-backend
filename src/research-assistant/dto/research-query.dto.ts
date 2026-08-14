import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Payload for a standalone one-shot research query.
 * No conversation thread required — just ask and get a grounded legal answer.
 */
export class ResearchQueryDto {
  @ApiProperty({
    example:
      'What is the limitation period for filing a civil suit in Nigeria under the Limitation Law?',
    description: 'The legal research question to answer.',
  })
  query!: string;

  @ApiPropertyOptional({
    description: 'Scope retrieval to specific ingested document IDs.',
    example: ['uuid-a', 'uuid-b'],
    type: [String],
  })
  documentIds?: string[];

  @ApiPropertyOptional({
    description:
      'Use the deep reasoning model (DeepSeek) instead of the fast chat model (Gemini Flash). ' +
      'Use for complex, multi-part, or cross-jurisdictional queries.',
    default: false,
  })
  useReasoningModel?: boolean;
}

/** Response shape for a standalone research query. */
export class ResearchResponseDto {
  @ApiProperty({ description: 'The AI-generated legal research answer.' })
  answer!: string;

  @ApiProperty({ description: 'AI model that produced the response.' })
  modelUsed!: string;

  @ApiPropertyOptional({
    description: 'Document excerpt chunks used to ground the response.',
    type: [String],
  })
  retrievedChunks?: string[];

  @ApiProperty({
    description: 'Automatically generated title summarising the query.',
  })
  queryTitle!: string;
}
