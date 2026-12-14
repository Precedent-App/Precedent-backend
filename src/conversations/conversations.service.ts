import { Injectable, Inject, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import type { SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'crypto';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { CreateConversationDto, CreateMessageDto } from './conversations.dto';

@Injectable()
export class ConversationsService {
  constructor(@Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient) {}

  private fail(message: string): never { throw new InternalServerErrorException(message); }
  private mapConversation(row: any) { return { id: row.id, userId: row.user_id, title: row.title, createdAt: row.created_at, updatedAt: row.updated_at }; }
  private mapMessage(row: any) { return { id: row.id, conversationId: row.conversation_id, role: row.role, content: row.content, createdAt: row.created_at }; }

  async create(userId: string, dto: CreateConversationDto) {
    const { data, error } = await this.supabase.from('conversations').insert({ id: randomUUID(), user_id: userId, title: dto.title ?? 'New Conversation' }).select('*').single();
    if (error) return this.fail(`Could not create conversation: ${error.message}`);
    return this.mapConversation(data);
  }
  async findAll(userId: string) {
    const { data, error } = await this.supabase.from('conversations').select('*').eq('user_id', userId).order('updated_at', { ascending: false });
    if (error) return this.fail(`Could not load conversations: ${error.message}`);
    return (data ?? []).map((row) => this.mapConversation(row));
  }
  async findOne(userId: string, id: string) {
    const { data, error } = await this.supabase.from('conversations').select('*').eq('id', id).eq('user_id', userId).maybeSingle();
    if (error) return this.fail(`Could not load conversation: ${error.message}`);
    if (!data) throw new NotFoundException(`Conversation with ID "${id}" not found.`);
    return this.mapConversation(data);
  }
  async rename(userId: string, id: string, title: string) {
    const { data, error } = await this.supabase.from('conversations').update({ title, updated_at: new Date().toISOString() }).eq('id', id).eq('user_id', userId).select('*').maybeSingle();
    if (error) return this.fail(`Could not rename conversation: ${error.message}`);
    if (!data) throw new NotFoundException(`Conversation with ID "${id}" not found.`);
    return this.mapConversation(data);
  }
  async remove(userId: string, id: string) {
    const { data, error } = await this.supabase.from('conversations').delete().eq('id', id).eq('user_id', userId).select('id').maybeSingle();
    if (error) return this.fail(`Could not delete conversation: ${error.message}`);
    if (!data) throw new NotFoundException(`Conversation with ID "${id}" not found.`);
    return { message: 'Conversation deleted' };
  }
  async getMessages(userId: string, conversationId: string) {
    await this.findOne(userId, conversationId);
    const { data, error } = await this.supabase.from('conversation_messages').select('*').eq('conversation_id', conversationId).order('created_at');
    if (error) return this.fail(`Could not load conversation messages: ${error.message}`);
    return (data ?? []).map((row) => this.mapMessage(row));
  }
  async addMessage(userId: string, conversationId: string, dto: CreateMessageDto) {
    await this.findOne(userId, conversationId);
    const { data, error } = await this.supabase.from('conversation_messages').insert({ id: randomUUID(), conversation_id: conversationId, role: dto.role, content: dto.content }).select('*').single();
    if (error) return this.fail(`Could not save message: ${error.message}`);
    await this.supabase.from('conversations').update({ updated_at: new Date().toISOString() }).eq('id', conversationId).eq('user_id', userId);
    return this.mapMessage(data);
  }
}
