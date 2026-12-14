import { Injectable, NotFoundException, InternalServerErrorException, Inject } from '@nestjs/common';
import type { SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'crypto';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { GroupedNotificationsDto, NotificationItemDto, NotificationCategory } from './dto/notification-response.dto';

@Injectable()
export class NotificationsService {
  constructor(@Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient) {}

  private map(row: any): NotificationItemDto {
    const createdAt = row.created_at;
    const elapsed = Math.max(0, Date.now() - new Date(createdAt).getTime());
    const minutes = Math.floor(elapsed / 60_000);
    const timeAgo = minutes < 1 ? 'Just now' : minutes < 60 ? `${minutes}m ago` : minutes < 1440 ? `${Math.floor(minutes / 60)}h ago` : `${Math.floor(minutes / 1440)}d ago`;
    return { id: row.id, userId: row.user_id, type: row.type, title: row.title, message: row.message, timeAgo, isRead: row.is_read, createdAt };
  }

  async getNotifications(userId: string): Promise<GroupedNotificationsDto> {
    const { data, error } = await this.supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false });
    if (error) throw new InternalServerErrorException(`Could not load notifications: ${error.message}`);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const items = (data ?? []).map((row) => this.map(row));
    return {
      today: items.filter((item) => new Date(item.createdAt) >= todayStart),
      earlier: items.filter((item) => new Date(item.createdAt) < todayStart),
    };
  }

  async markAllAsRead(userId: string): Promise<{ message: string; count: number }> {
    const { data, error } = await this.supabase.from('notifications').update({ is_read: true }).eq('user_id', userId).eq('is_read', false).select('id');
    if (error) throw new InternalServerErrorException(`Could not update notifications: ${error.message}`);
    return { message: 'All notifications marked as read.', count: data?.length ?? 0 };
  }

  async markAsRead(userId: string, notificationId: string): Promise<NotificationItemDto> {
    const { data, error } = await this.supabase.from('notifications').update({ is_read: true }).eq('id', notificationId).eq('user_id', userId).select('*').maybeSingle();
    if (error) throw new InternalServerErrorException(`Could not update notification: ${error.message}`);
    if (!data) throw new NotFoundException(`Notification with ID "${notificationId}" not found.`);
    return this.map(data);
  }

  async createInternalNotification(userId: string, type: NotificationCategory, title: string, message: string): Promise<NotificationItemDto> {
    const { data, error } = await this.supabase.from('notifications').insert({ id: randomUUID(), user_id: userId, type, title, message, is_read: false }).select('*').single();
    if (error) throw new InternalServerErrorException(`Could not create notification: ${error.message}`);
    return this.map(data);
  }
}
