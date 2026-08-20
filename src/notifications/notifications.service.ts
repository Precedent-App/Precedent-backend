import { Injectable, NotFoundException } from '@nestjs/common';
import { GroupedNotificationsDto, NotificationItemDto, NotificationCategory } from './dto/notification-response.dto';

@Injectable()
export class NotificationsService {
  private notifications: NotificationItemDto[] = [
    {
      id: 'notif-1',
      userId: 'user-default',
      type: 'deadline',
      title: 'Upcoming Deadline: Criminal Law Essay',
      message: 'Submission required by midnight for the Case Analysis module.',
      timeAgo: '2h ago',
      isRead: false,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'notif-2',
      userId: 'user-default',
      type: 'summary',
      title: 'New Case Summary: R v Brown [1993]',
      message: 'A new scholarly summary of the HL decision on consent is available.',
      timeAgo: '5h ago',
      isRead: false,
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'notif-3',
      userId: 'user-default',
      type: 'course_update',
      title: 'Course Update: Equity & Trusts',
      message: 'Week 7 seminar materials have been uploaded to your library.',
      timeAgo: 'Yesterday',
      isRead: true,
      createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'notif-4',
      userId: 'user-default',
      type: 'security',
      title: 'Account Security: New Login Detected',
      message: 'Your account was accessed from a new Chrome session in London.',
      timeAgo: '2 days ago',
      isRead: true,
      createdAt: new Date(Date.now() - 50 * 60 * 60 * 1000).toISOString(),
    },
  ];

  /**
   * Get grouped notifications feed (TODAY vs EARLIER) for authenticated user.
   */
  async getNotifications(userId: string): Promise<GroupedNotificationsDto> {
    const userNotifs = this.notifications.filter(
      (n) => n.userId === userId || n.userId === 'user-default',
    );

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const today: NotificationItemDto[] = [];
    const earlier: NotificationItemDto[] = [];

    for (const notif of userNotifs) {
      const createdDate = new Date(notif.createdAt);
      if (createdDate >= startOfToday) {
        today.push(notif);
      } else {
        earlier.push(notif);
      }
    }

    return { today, earlier };
  }

  /**
   * Mark all notifications for authenticated user as read.
   */
  async markAllAsRead(userId: string): Promise<{ message: string; count: number }> {
    let count = 0;
    this.notifications = this.notifications.map((notif) => {
      if (notif.userId === userId || notif.userId === 'user-default') {
        if (!notif.isRead) count++;
        return { ...notif, isRead: true };
      }
      return notif;
    });

    return { message: 'All notifications marked as read.', count };
  }

  /**
   * Mark a single notification as read for authenticated user.
   */
  async markAsRead(userId: string, notificationId: string): Promise<NotificationItemDto> {
    const notifIndex = this.notifications.findIndex(
      (n) => n.id === notificationId && (n.userId === userId || n.userId === 'user-default'),
    );

    if (notifIndex === -1) {
      throw new NotFoundException(`Notification with ID "${notificationId}" not found.`);
    }

    this.notifications[notifIndex].isRead = true;
    return this.notifications[notifIndex];
  }

  /**
   * Internal method for backend processors to trigger new user notifications.
   */
  async createInternalNotification(
    userId: string,
    type: NotificationCategory,
    title: string,
    message: string,
  ): Promise<NotificationItemDto> {
    const newNotif: NotificationItemDto = {
      id: `notif-${Date.now()}`,
      userId,
      type,
      title,
      message,
      timeAgo: 'Just now',
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    this.notifications.unshift(newNotif);
    return newNotif;
  }
}
