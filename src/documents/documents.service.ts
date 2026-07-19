import { Injectable, NotFoundException } from '@nestjs/common';
import { StorageService } from '../storage/storage.service';
import { StorageBucket } from '../storage/enums/storage-bucket.enum';
import { randomUUID } from 'crypto';

@Injectable()
export class DocumentsService {
  // In-memory store to simulate database persistence during runtime
  private readonly mockDb = new Map<
    string,
    { id: string; path: string; name: string }
  >();

  constructor(private readonly storageService: StorageService) {}

  /**
   * Placeholder to upload/ingest document metadata and queue processing.
   */
  async ingest(filename: string): Promise<string> {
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
    file: Express.Multer.File,
    userId?: string,
  ): Promise<{ id: string; path: string; name: string }> {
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

    const docId = randomUUID();
    const documentRecord = {
      id: docId,
      path,
      name: file.originalname,
    };

    this.mockDb.set(docId, documentRecord);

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
}
