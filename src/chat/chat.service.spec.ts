import { Test, TestingModule } from '@nestjs/testing';
import { ChatService } from './chat.service';

describe('ChatService', () => {
  let service: ChatService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ChatService],
    }).compile();

    service = module.get<ChatService>(ChatService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendMessage', () => {
    it('should return a placeholder confirmation string', async () => {
      const result = await service.sendMessage('conv-1', 'Hello');

      expect(result).toContain('conv-1');
      expect(result).toContain('Hello');
    });
  });

  describe('getHistory', () => {
    it('should return a placeholder history array', async () => {
      const result = await service.getHistory('conv-1');

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toContain('conv-1');
    });
  });
});
