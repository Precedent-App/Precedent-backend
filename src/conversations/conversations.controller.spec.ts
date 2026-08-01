import { Test, TestingModule } from '@nestjs/testing';
import { ConversationsController } from './conversations.controller';
import { ConversationsService } from './conversations.service';

describe('ConversationsController', () => {
  let controller: ConversationsController;
  let service: ConversationsService;

  const mockConversationsService = {
    create: jest.fn().mockResolvedValue({ id: 'conv-1', title: 'New Conversation' }),
    findAll: jest.fn().mockResolvedValue([{ id: 'conv-1', title: 'New Conversation' }]),
    findOne: jest.fn().mockResolvedValue({ id: 'conv-1', title: 'New Conversation' }),
    rename: jest.fn().mockResolvedValue({ id: 'conv-1', title: 'Renamed' }),
    remove: jest.fn().mockResolvedValue({ message: 'Conversation deleted' }),
    getMessages: jest.fn().mockResolvedValue([{ id: 'msg-1', content: 'Hello' }]),
    addMessage: jest.fn().mockResolvedValue({ id: 'msg-2', content: 'Reply' }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ConversationsController],
      providers: [
        {
          provide: ConversationsService,
          useValue: mockConversationsService,
        },
      ],
    }).compile();

    controller = module.get<ConversationsController>(ConversationsController);
    service = module.get<ConversationsService>(ConversationsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should extract userId from req.user and call service.create', async () => {
      const req = { user: { id: 'user-123' }, headers: {} };
      const dto = { title: 'Test Brief' };

      const result = await controller.create(req, dto);

      expect(service.create).toHaveBeenCalledWith('user-123', dto);
      expect(result).toEqual({ id: 'conv-1', title: 'New Conversation' });
    });

    it('should fallback to x-user-id header if req.user is undefined', async () => {
      const req = { headers: { 'x-user-id': 'header-user-456' } };
      const dto = { title: 'Test Brief' };

      await controller.create(req, dto);

      expect(service.create).toHaveBeenCalledWith('header-user-456', dto);
    });
  });

  describe('findAll', () => {
    it('should list all conversations for user', async () => {
      const req = { user: { id: 'user-123' }, headers: {} };

      const result = await controller.findAll(req);

      expect(service.findAll).toHaveBeenCalledWith('user-123');
      expect(result).toEqual([{ id: 'conv-1', title: 'New Conversation' }]);
    });
  });

  describe('findOne', () => {
    it('should return a single conversation', async () => {
      const req = { user: { id: 'user-123' }, headers: {} };

      const result = await controller.findOne(req, 'conv-1');

      expect(service.findOne).toHaveBeenCalledWith('user-123', 'conv-1');
      expect(result).toEqual({ id: 'conv-1', title: 'New Conversation' });
    });
  });

  describe('rename', () => {
    it('should rename a conversation', async () => {
      const req = { user: { id: 'user-123' }, headers: {} };
      const dto = { title: 'Renamed' };

      const result = await controller.rename(req, 'conv-1', dto);

      expect(service.rename).toHaveBeenCalledWith('user-123', 'conv-1', 'Renamed');
      expect(result).toEqual({ id: 'conv-1', title: 'Renamed' });
    });
  });

  describe('remove', () => {
    it('should remove a conversation', async () => {
      const req = { user: { id: 'user-123' }, headers: {} };

      const result = await controller.remove(req, 'conv-1');

      expect(service.remove).toHaveBeenCalledWith('user-123', 'conv-1');
      expect(result).toEqual({ message: 'Conversation deleted' });
    });
  });

  describe('getMessages', () => {
    it('should retrieve conversation message history', async () => {
      const req = { user: { id: 'user-123' }, headers: {} };

      const result = await controller.getMessages(req, 'conv-1');

      expect(service.getMessages).toHaveBeenCalledWith('user-123', 'conv-1');
      expect(result).toEqual([{ id: 'msg-1', content: 'Hello' }]);
    });
  });

  describe('addMessage', () => {
    it('should add message to conversation', async () => {
      const req = { user: { id: 'user-123' }, headers: {} };
      const dto = { content: 'Reply', role: 'user' };

      const result = await controller.addMessage(req, 'conv-1', dto as any);

      expect(service.addMessage).toHaveBeenCalledWith('user-123', 'conv-1', dto);
      expect(result).toEqual({ id: 'msg-2', content: 'Reply' });
    });
  });
});
