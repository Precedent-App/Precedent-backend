import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';

describe('NotificationsController', () => {
  let controller: NotificationsController;
  let service: NotificationsService;

  const mockNotificationsService = {
    getNotifications: jest.fn().mockResolvedValue({ today: [], earlier: [] }),
    markAllAsRead: jest.fn().mockResolvedValue({ message: 'All read', count: 2 }),
    markAsRead: jest.fn().mockResolvedValue({ id: 'notif-1', isRead: true }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotificationsController],
      providers: [
        {
          provide: NotificationsService,
          useValue: mockNotificationsService,
        },
      ],
    }).compile();

    controller = module.get<NotificationsController>(NotificationsController);
    service = module.get<NotificationsService>(NotificationsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getNotifications', () => {
    it('should delegate to notificationsService.getNotifications', async () => {
      const req = { user: { id: 'user-123' } };
      const result = await controller.getNotifications(req);

      expect(service.getNotifications).toHaveBeenCalledWith('user-123');
      expect(result).toEqual({ today: [], earlier: [] });
    });
  });

  describe('markAllAsRead', () => {
    it('should delegate to notificationsService.markAllAsRead', async () => {
      const req = { user: { id: 'user-123' } };
      const result = await controller.markAllAsRead(req);

      expect(service.markAllAsRead).toHaveBeenCalledWith('user-123');
      expect(result).toEqual({ message: 'All read', count: 2 });
    });
  });

  describe('markAsRead', () => {
    it('should delegate to notificationsService.markAsRead', async () => {
      const req = { user: { id: 'user-123' } };
      const result = await controller.markAsRead(req, 'notif-1');

      expect(service.markAsRead).toHaveBeenCalledWith('user-123', 'notif-1');
      expect(result).toEqual({ id: 'notif-1', isRead: true });
    });
  });
});
