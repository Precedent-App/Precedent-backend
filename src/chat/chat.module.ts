import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { SupabaseModule } from '../supabase/supabase.module';
import { AiModule } from '../ai/ai.module';
import { ConversationsModule } from '../conversations/conversations.module';
import { RetrievalModule } from '../retrieval/retrieval.module';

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
  imports: [SupabaseModule, AiModule, ConversationsModule, RetrievalModule],
  controllers: [ChatController],
  providers: [ChatService],
  exports: [ChatService],
})
export class ChatModule {}
