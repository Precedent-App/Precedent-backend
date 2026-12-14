import { Injectable, Inject, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import type { SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'crypto';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { SummaryJobData } from '../queue/types/queue-jobs.interface';

@Injectable()
export class SummariesService {
  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    @InjectQueue('summary') private readonly summaryQueue: Queue<SummaryJobData>,
  ) {}

  async getSummary(documentId: string, userId: string) {
    const { data, error } = await this.supabase.from('summaries').select('*').eq('document_id', documentId).eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (error) throw new InternalServerErrorException(`Could not load summary: ${error.message}`);
    if (!data) throw new NotFoundException(`No summary found for document: ${documentId}`);
    return data;
  }

  async requestSummaryGeneration(documentId: string, userId: string) {
    const { data: doc, error } = await this.supabase.from('documents').select('id').eq('id', documentId).eq('user_id', userId).maybeSingle();
    if (error) throw new InternalServerErrorException(`Could not load document: ${error.message}`);
    if (!doc) throw new NotFoundException(`Document with ID "${documentId}" not found.`);
    const { data: existing, error: lookupError } = await this.supabase.from('summaries').select('id').eq('document_id', documentId).eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (lookupError) throw new InternalServerErrorException(`Could not find existing summary: ${lookupError.message}`);
    const pendingRecord = { user_id: userId, document_id: documentId, content: '', status: 'PENDING', updated_at: new Date().toISOString() };
    const { data: summary, error: summaryError } = existing
      ? await this.supabase.from('summaries').update(pendingRecord).eq('id', existing.id).select('id').single()
      : await this.supabase.from('summaries').insert(pendingRecord).select('id').single();
    if (summaryError) throw new InternalServerErrorException(`Could not create summary job: ${summaryError.message}`);
    try {
      await this.summaryQueue.add('generate-summary', { documentId, userId });
    } catch (queueError) {
      await this.supabase.from('summaries').update({ status: 'FAILED', updated_at: new Date().toISOString() }).eq('id', summary.id);
      throw queueError;
    }
    return { message: 'Summary generation started', documentId, summaryId: summary.id, status: 'PENDING' };
  }

  async saveSummary(summaryId: string, content: string) {
    const { error } = await this.supabase.from('summaries').update({ content, status: 'COMPLETED', updated_at: new Date().toISOString() }).eq('id', summaryId);
    if (error) throw new InternalServerErrorException(`Failed to save summary: ${error.message}`);
  }

  async saveSummaryForDocument(documentId: string, userId: string | undefined, content: string) {
    let ownerId = userId;
    if (!ownerId) {
      const { data: doc, error } = await this.supabase.from('documents').select('user_id').eq('id', documentId).maybeSingle();
      if (error) throw new InternalServerErrorException(`Could not load document owner: ${error.message}`);
      ownerId = doc?.user_id;
    }
    if (!ownerId) throw new NotFoundException(`Document with ID "${documentId}" not found.`);
    const { data: existing, error: lookupError } = await this.supabase.from('summaries').select('id').eq('document_id', documentId).eq('user_id', ownerId).order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (lookupError) throw new InternalServerErrorException(`Could not find existing summary: ${lookupError.message}`);
    const record = { user_id: ownerId, document_id: documentId, content, status: 'COMPLETED', updated_at: new Date().toISOString() };
    const { error } = existing
      ? await this.supabase.from('summaries').update(record).eq('id', existing.id)
      : await this.supabase.from('summaries').insert(record);
    if (error) throw new InternalServerErrorException(`Failed to save summary: ${error.message}`);
  }

  async ensurePendingDocumentSummary(documentId: string, userId?: string): Promise<string> {
    let ownerId = userId;
    if (!ownerId) {
      const { data: doc, error } = await this.supabase.from('documents').select('user_id').eq('id', documentId).maybeSingle();
      if (error) throw new InternalServerErrorException(`Could not load document owner: ${error.message}`);
      ownerId = doc?.user_id;
    }
    if (!ownerId) throw new NotFoundException(`Document with ID "${documentId}" not found.`);
    const { data: existing, error: lookupError } = await this.supabase.from('summaries').select('id').eq('document_id', documentId).eq('user_id', ownerId).order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (lookupError) throw new InternalServerErrorException(`Could not find existing summary: ${lookupError.message}`);
    const pending = { user_id: ownerId, document_id: documentId, content: '', status: 'PENDING', updated_at: new Date().toISOString() };
    const { error } = existing
      ? await this.supabase.from('summaries').update(pending).eq('id', existing.id)
      : await this.supabase.from('summaries').insert(pending);
    if (error) throw new InternalServerErrorException(`Could not persist pending summary: ${error.message}`);
    return ownerId;
  }

  async saveTextSummary(summaryId: string, content: string) {
    return this.saveSummary(summaryId, content);
  }

  async markSummaryFailed(summaryId: string) {
    const { error } = await this.supabase.from('summaries').update({ status: 'FAILED', updated_at: new Date().toISOString() }).eq('id', summaryId);
    if (error) throw new InternalServerErrorException(`Could not mark summary failed: ${error.message}`);
  }

  async markDocumentSummaryFailed(documentId: string, userId: string) {
    const { error } = await this.supabase.from('summaries').update({ status: 'FAILED', updated_at: new Date().toISOString() }).eq('document_id', documentId).eq('user_id', userId);
    if (error) throw new InternalServerErrorException(`Could not mark document summary failed: ${error.message}`);
  }

  async getChunksForDocument(documentId: string, userId?: string): Promise<string[]> {
    if (userId) {
      const { data: doc, error: docError } = await this.supabase.from('documents').select('id').eq('id', documentId).eq('user_id', userId).maybeSingle();
      if (docError) throw new InternalServerErrorException(`Could not verify document ownership: ${docError.message}`);
      if (!doc) throw new NotFoundException(`Document with ID "${documentId}" not found.`);
    }
    const { data, error } = await this.supabase.from('document_chunks').select('content').eq('document_id', documentId).order('chunk_index', { ascending: true });
    if (error) throw new InternalServerErrorException(`Could not load document chunks: ${error.message}`);
    if (!data?.length) throw new NotFoundException(`No chunks found for document: ${documentId}`);
    return data.map((chunk) => chunk.content);
  }

  async enqueueTextSummary(userId: string, text: string, title?: string) {
    const summaryId = randomUUID();
    const { error } = await this.supabase.from('summaries').insert({ id: summaryId, user_id: userId, title: title ?? null, content: '', status: 'PENDING' });
    if (error) throw new InternalServerErrorException(`Could not create summary job: ${error.message}`);
    try {
      await this.summaryQueue.add('generate-summary', { documentId: '', summaryId, text, userId, title });
    } catch (error) {
      await this.supabase.from('summaries').update({ status: 'FAILED' }).eq('id', summaryId);
      throw error;
    }
    return { message: 'Raw text summarization job enqueued successfully.', summaryId, status: 'PENDING' };
  }

  async getLibrary(userId: string) {
    const { data, error } = await this.supabase.from('summaries').select('*').eq('user_id', userId).order('created_at', { ascending: false });
    if (error) throw new InternalServerErrorException(`Could not load summaries: ${error.message}`);
    return data ?? [];
  }

  async getSummariesCount(userId: string): Promise<number> {
    const { count, error } = await this.supabase.from('summaries').select('id', { count: 'exact', head: true }).eq('user_id', userId);
    if (error) throw new InternalServerErrorException(`Could not count summaries: ${error.message}`);
    return count ?? 0;
  }
}
