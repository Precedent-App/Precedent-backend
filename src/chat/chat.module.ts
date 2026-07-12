import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';

/**
 * ChatModule
 * 
 * Future responsibilities:
 * - Register ChatController and ChatService.
 * - Import RetrievalModule to allow prompt augmentations (RAG).
 * - Import AIModule for text completion generation.
 * - Export ChatService if custom integrations need chat triggers.
 */
@Module({
  controllers: [ChatController],
  providers: [ChatService],
  exports: [ChatService],
})
export class ChatModule {}
