import { Test, TestingModule } from '@nestjs/testing';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { BadRequestException } from '@nestjs/common';
import { StorageException } from '../storage/exceptions/storage.exception';

describe('DocumentsController', () => {
  let controller: DocumentsController;
  let service: DocumentsService;

  const mockDocumentsService = {
    ingest: jest.fn().mockResolvedValue('ingested'),
    getMetadata: jest.fn().mockResolvedValue({ id: '123', name: 'test.pdf' }),
    uploadDocument: jest.fn().mockResolvedValue({
      id: '123',
      path: 'path',
      name: 'test.pdf',
    }),
    getDocumentDownloadUrl: jest.fn().mockResolvedValue('https://signed-url.com'),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [DocumentsController],
      providers: [
        {
          provide: DocumentsService,
          useValue: mockDocumentsService,
        },
      ],
    }).compile();

    controller = module.get<DocumentsController>(DocumentsController);
    service = module.get<DocumentsService>(DocumentsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('uploadFile', () => {
    it('should upload a file and return the document record', async () => {
      const mockFile = {
        originalname: 'test.pdf',
        buffer: Buffer.from('test'),
      } as Express.Multer.File;

      const result = await controller.uploadFile(mockFile);

      expect(service.uploadDocument).toHaveBeenCalledWith(mockFile);
      expect(result).toEqual({ id: '123', path: 'path', name: 'test.pdf' });
    });

    it('should throw BadRequestException if no file is provided', async () => {
      await expect(controller.uploadFile(null as any)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException if service throws StorageException', async () => {
      const mockFile = {
        originalname: 'test.pdf',
        buffer: Buffer.from('test'),
      } as Express.Multer.File;

      mockDocumentsService.uploadDocument.mockRejectedValue(
        new StorageException('Storage full'),
      );

      await expect(controller.uploadFile(mockFile)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('getDownloadUrl', () => {
    it('should return the signed download URL', async () => {
      const result = await controller.getDownloadUrl('123');

      expect(service.getDocumentDownloadUrl).toHaveBeenCalledWith('123');
      expect(result).toEqual({ url: 'https://signed-url.com' });
    });

    it('should throw BadRequestException if service throws StorageException', async () => {
      mockDocumentsService.getDocumentDownloadUrl.mockRejectedValue(
        new StorageException('Failed to generate URL'),
      );

      await expect(controller.getDownloadUrl('123')).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
