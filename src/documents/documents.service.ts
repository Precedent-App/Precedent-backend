import { Injectable, NotFoundException, BadRequestException, Inject } from '@nestjs/common';
import { StorageService } from '../storage/storage.service';
import { StorageBucket } from '../storage/enums/storage-bucket.enum';
import { randomUUID } from 'crypto';
import { PDFParse } from 'pdf-parse';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { QueueService } from '../queue/queue.service';

@Injectable()
export class DocumentsService {

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly storageService: StorageService,
    private readonly queueService: QueueService,
  ) {}

  async ingest(filename: string): Promise<string> {
    throw new BadRequestException(`Metadata-only ingestion is unsupported for "${filename}". Upload a PDF instead.`);
  }

  /**
   * Fetch document metadata.
   */
  async getMetadata(id: string, userId: string): Promise<any> {
    const { data, error } = await this.supabase.from('documents').select('id, user_id, name, file_url, status, created_at, updated_at').eq('id', id).eq('user_id', userId).maybeSingle();
    if (error) throw new Error(`Could not load document metadata: ${error.message}`);
    if (!data) {
      throw new NotFoundException(`Document with ID "${id}" not found`);
    }
    return { id: data.id, userId: data.user_id, name: data.name, path: data.file_url, status: data.status, createdAt: data.created_at, updatedAt: data.updated_at };
  }

  /**
   * Ingest and upload a new document to storage, then save its metadata.
   */
  async uploadDocument(
    file: any,
    userId?: string,
  ): Promise<{ id: string; path: string; name: string }> {
    const docId = randomUUID();
    const path = this.storageService.generatePath(
      StorageBucket.RAW_DOCUMENTS,
      file.originalname,
      userId,
    );

    await this.storageService.upload(
      StorageBucket.RAW_DOCUMENTS,
      path,
      file.buffer,
      file.mimetype,
    );

    const { data, error } = await this.supabase.from('documents').insert({
      id: docId,
      user_id: userId,
      name: file.originalname,
      file_url: path,
      status: 'PENDING',
    }).select('id, file_url, name').single();

    if (error) {
      await this.storageService.delete(StorageBucket.RAW_DOCUMENTS, path);
      throw error;
    }

    await this.queueService.addDocumentProcessingJob(docId, userId);

    return { id: data.id, path: data.file_url, name: data.name };
  }

  /**
   * Securely retrieve the signed download URL for a document by its metadata ID.
   */
  async getDocumentDownloadUrl(id: string, userId: string): Promise<string> {
    const { data: doc, error } = await this.supabase.from('documents').select('file_url').eq('id', id).eq('user_id', userId).maybeSingle();
    if (error) throw new Error(`Could not load document: ${error.message}`);
    if (!doc) {
      throw new NotFoundException(`Document with ID "${id}" not found`);
    }
    return this.storageService.getSignedDownloadUrl(
      StorageBucket.RAW_DOCUMENTS,
      doc.file_url,
    );
  }

  async processDocument(documentId: string) {
    try {
      const { data: doc, error: docError } = await this.supabase
      .from('documents')
      .select('file_url')
      .eq('id', documentId)
      .single();

      if (docError || !doc) throw new Error('Document not found in DB');

      const pdfBuffer = await this.storageService.download(
        StorageBucket.RAW_DOCUMENTS,
        doc.file_url
      );

      const parser = new PDFParse({
        data: pdfBuffer
      })
      try {
        const data = await parser.getText();
        
        const cleanedText = data.text.replace(/\u0000/g, '').replace(/\s+/g, ' ').trim();
        if (!cleanedText) throw new Error('No text found in PDF');

        const chunks = this.chunkText(cleanedText);

        const rowsToInsert = chunks.map((content, i) => ({
          document_id: documentId,
          chunk_index: i,
          content: content,
          metadata: { source: 'pdf', words: content.split(' ').length }
        }));

        const { error: clearError } = await this.supabase.from('document_chunks').delete().eq('document_id', documentId);
        if (clearError) throw clearError;
        const { error: insertError } = await this.supabase.from('document_chunks').insert(rowsToInsert);
        if (insertError) throw insertError;

        const { error: statusError } = await this.supabase.from('documents').update({ status: 'PROCESSED' }).eq('id', documentId);
        if (statusError) throw statusError;
        
        console.log(`✅ Document ${documentId} processed: ${chunks.length} chunks saved`)
        return { success: true, chunksCreated: chunks.length };

  
      } finally{
        await parser.destroy();
      }
    } catch (error) {
      console.error('Processing failed:', error);
      await this.supabase.from('documents').update({ status: 'FAILED' }).eq('id', documentId);
      throw error;
    }
  }

  private chunkText(text: string): string[] {
    const words = text.split(' ');
    const chunkSize = 500;
    const overlap = 50;
    const chunks: string[] =[];
    for (let i = 0; i < words.length; i += chunkSize - overlap) {
      const chunk = words.slice(i, i + chunkSize).join(' ');
      if (chunk.trim()) chunks.push(chunk);
    }
    return chunks;
  }
}
