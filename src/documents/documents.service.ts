import { Injectable, NotFoundException } from '@nestjs/common';
import { StorageService } from '../storage/storage.service';
import { StorageBucket } from '../storage/enums/storage-bucket.enum';
import { randomUUID } from 'crypto';
import * as pdf from 'pdf-parse';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Express } from 'express';

@Injectable()
export class DocumentsService {

  private supabase: SupabaseClient;

  constructor(
    private configService: ConfigService,
    private readonly storageService: StorageService){
    const supabaseUrl = this.configService.get<string>('supabase.url')!;
    const supabaseKey = this.configService.get<string>('supabase.serviceRoleKey')!;

    this.supabase = createClient(supabaseUrl, supabaseKey);
  }
  // In-memory store to simulate database persistence during runtime
  private readonly mockDb = new Map<
    string,
    { id: string; path: string; name: string; status?: string }
  >();

  async ingest(filename: string): Promise<string> {
    const id = randomUUID();
    this.mockDb.set(id, { id, path: filename, name: filename, status: 'PENDING' });
    return `DocumentsService.ingest placeholder for file: ${filename}`;
  }

  /**
   * Fetch document metadata.
   */
  async getMetadata(id: string): Promise<any> {
    const doc = this.mockDb.get(id);
    if (!doc) {
      throw new NotFoundException(`Document with ID "${id}" not found`);
    }
    return doc;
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

    const documentRecord = {
      id: docId,
      path,
      name: file.originalname,
      status: 'PENDING',
    };

    this.mockDb.set(docId, documentRecord);

    await this.supabase.from('document').insert({
      id: docId,
      user_id: userId,
      name: file.originalname,
      file_url: path,
      status: 'PENDING',
    });

    return documentRecord;
  }

  /**
   * Securely retrieve the signed download URL for a document by its metadata ID.
   */
  async getDocumentDownloadUrl(id: string, userId?: string): Promise<string> {
    const doc = this.mockDb.get(id);
    if (!doc) {
      throw new NotFoundException(`Document with ID "${id}" not found`);
    }

    // Role-based or user-ownership checks would be performed here.

    return this.storageService.getSignedDownloadUrl(
      StorageBucket.RAW_DOCUMENTS,
      doc.path,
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

      const data = await (pdf as any)(pdfBuffer);
      const cleanedText = data.text.replace(/\s+/g, ' ').trim();
      if (!cleanedText) throw new Error('No text found in PDF');

      const chunks = this.chunkText(cleanedText);

      const rowsToInsert = chunks.map((content, i) => ({
        document_id: documentId,
        chunk_index: i,
        content: content,
        metadata: { source: 'pdf', words: content.split(' ').length }
      }));

      const { error: insertError } = await this.supabase.from('document_chunks').insert(rowsToInsert);
      if (insertError) throw insertError;

      await this.supabase.from('documents').update({ status: 'PROCESSED' }).eq('id', documentId);
      this.mockDb.set(documentId, { ...this.mockDb.get(documentId)!, status: 'PROCESSED' });
      
      console.log(`✅ Document ${documentId} processed: ${chunks.length} chunks saved`)
      return { success: true, chunksCreated: chunks.length };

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