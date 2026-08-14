import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// ─────────────────────────────────────────────────────────────────────────────
// Request DTOs
// ─────────────────────────────────────────────────────────────────────────────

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

/**
 * Payload for the main research assistant chat endpoint.
 * `query` is the user's message. `documentIds` optionally scopes
 * the RAG retrieval to specific ingested documents.
 */
export class ChatRequestDto {
  @ApiProperty({
    example: 'Explain the elements of a valid contract under Nigerian law.',
  })
  query!: string;

  @ApiPropertyOptional({
    description:
      'Optional array of document IDs to scope retrieval context to.',
    example: ['uuid-doc-1', 'uuid-doc-2'],
    type: [String],
  })
  documentIds?: string[];

  @ApiPropertyOptional({
    description:
      'Force reasoning model for complex multi-part queries. Defaults to fast chat model.',
    example: false,
    default: false,
  })
  useReasoningModel?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Response shapes
// ─────────────────────────────────────────────────────────────────────────────

export class MessageResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() conversationId!: string;
  @ApiProperty({ enum: ['user', 'assistant', 'system'] }) role!: string;
  @ApiProperty() content!: string;
  @ApiPropertyOptional() tokenCount?: number;
  @ApiPropertyOptional() modelUsed?: string;
  @ApiProperty() createdAt!: string;
}

export class ChatResponseDto {
  @ApiProperty({ description: 'The assistant reply' })
  reply!: string;

  @ApiProperty({ description: 'The persisted assistant message record' })
  message!: MessageResponseDto;

  @ApiProperty({ description: 'AI model used for this response' })
  modelUsed!: string;

  @ApiPropertyOptional({
    description: 'Context chunks retrieved from document store',
    type: [String],
  })
  retrievedChunks?: string[];
}

export class ConversationResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() userId!: string;
  @ApiProperty() title!: string;
  @ApiProperty() createdAt!: string;
  @ApiProperty() updatedAt!: string;
}
