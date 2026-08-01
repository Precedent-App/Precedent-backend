import { Test, TestingModule } from '@nestjs/testing';
import { ConversationsService } from './conversations.service';

describe('ConversationsService', () => {
  let service: ConversationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ConversationsService],
    }).compile();

    service = module.get<ConversationsService>(ConversationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should return a new conversation object with user id and title', async () => {
      const result = await service.create('user-1', { title: 'Legal Research' });

      expect(result).toEqual({
        id: 'todo',
        userId: 'user-1',
        title: 'Legal Research',
      });
    });

    it('should default title to New Conversation if omitted', async () => {
      const result = await service.create('user-1', {});

      expect(result.title).toBe('New Conversation');
    });
  });

  describe('findAll', () => {
    it('should return an array of conversations', async () => {
      const result = await service.findAll('user-1');

      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('findOne', () => {
    it('should return a conversation by id', async () => {
      const result = await service.findOne('user-1', 'conv-123');

      expect(result).toEqual({
        id: 'conv-123',
        userId: 'user-1',
        title: 'todo',
      });
    });
  });

  describe('rename', () => {
    it('should update conversation title', async () => {
      const result = await service.rename('user-1', 'conv-123', 'Updated Title');

      expect(result).toEqual({
        id: 'conv-123',
        userId: 'user-1',
        title: 'Updated Title',
      });
    });
  });

  describe('remove', () => {
    it('should return confirmation message on deletion', async () => {
      const result = await service.remove('user-1', 'conv-123');

      expect(result).toEqual({ message: 'Conversation deleted' });
    });
  });

  describe('getMessages', () => {
    it('should return messages list', async () => {
      const result = await service.getMessages('user-1', 'conv-123');

      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('addMessage', () => {
    it('should append a message to conversation', async () => {
      const dto = { content: 'What is tort law?', role: 'user' };

      const result = await service.addMessage('user-1', 'conv-123', dto as any);

      expect(result).toEqual({
        id: 'todo',
        conversationId: 'conv-123',
        content: 'What is tort law?',
        role: 'user',
      });
    });
  });
});
