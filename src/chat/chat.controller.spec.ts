import { Test, TestingModule } from '@nestjs/testing';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';

describe('ChatController', () => {
  let controller: ChatController;
  let service: ChatService;

  const mockChatService = {
    sendMessage: jest.fn().mockResolvedValue('Message sent response'),
    getHistory: jest.fn().mockResolvedValue(['Message 1', 'Message 2']),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChatController],
      providers: [
        {
          provide: ChatService,
          useValue: mockChatService,
        },
      ],
    }).compile();

    controller = module.get<ChatController>(ChatController);
    service = module.get<ChatService>(ChatService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('sendMessage', () => {
    it('should delegate sendMessage call to chatService', async () => {
      const result = await controller.sendMessage('conv-1', 'Test message');

      expect(service.sendMessage).toHaveBeenCalledWith('conv-1', 'Test message');
      expect(result).toBe('Message sent response');
    });
  });

  describe('getHistory', () => {
    it('should delegate getHistory call to chatService', async () => {
      const result = await controller.getHistory('conv-1');

      expect(service.getHistory).toHaveBeenCalledWith('conv-1');
      expect(result).toEqual(['Message 1', 'Message 2']);
    });
  });
});
