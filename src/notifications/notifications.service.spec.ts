import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsService } from './notifications.service';
import { NotFoundException } from '@nestjs/common';

describe('NotificationsService', () => {
  let service: NotificationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NotificationsService],
    }).compile();

    service = module.get<NotificationsService>(NotificationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getNotifications', () => {
    it('should return notifications grouped into today and earlier', async () => {
      const result = await service.getNotifications('user-default');

      expect(result).toHaveProperty('today');
      expect(result).toHaveProperty('earlier');
      expect(Array.isArray(result.today)).toBe(true);
      expect(Array.isArray(result.earlier)).toBe(true);
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all notifications as read for user', async () => {
      const result = await service.markAllAsRead('user-default');

      expect(result.message).toContain('marked as read');

      const notifs = await service.getNotifications('user-default');
      const allRead = [...notifs.today, ...notifs.earlier].every((n) => n.isRead);
      expect(allRead).toBe(true);
    });
  });

  describe('markAsRead', () => {
    it('should mark single notification as read', async () => {
      const notif = await service.markAsRead('user-default', 'notif-1');
      expect(notif.isRead).toBe(true);
    });

    it('should throw NotFoundException for non-existent notification ID', async () => {
      await expect(service.markAsRead('user-default', 'non-existent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
