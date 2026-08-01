import { Injectable } from '@nestjs/common';
import { CreateConversationDto, CreateMessageDto } from './conversations.dto';

@Injectable()
export class ConversationsService {
  async create(userId: string, dto: CreateConversationDto) {
    return { id: 'todo', userId, title: dto.title ?? 'New Conversation' };
  }

  async findAll(userId: string) {
    return [];
  }

  async findOne(userId: string, id: string) {
    return { id, userId, title: 'todo' };
  }

  async rename(userId: string, id: string, title: string) {
    return { id, userId, title };
  }

  async remove(userId: string, id: string) {
    return { message: 'Conversation deleted' };
  }

  async getMessages(userId: string, conversationId: string) {
    return [];
  }

  async addMessage(userId: string, conversationId: string, dto: CreateMessageDto) {
    return { id: 'todo', conversationId, ...dto };
  }
}
