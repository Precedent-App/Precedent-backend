import { ApiProperty } from '@nestjs/swagger';

export type NotificationCategory = 'deadline' | 'summary' | 'course_update' | 'security';

export class NotificationItemDto {
  @ApiProperty({ example: 'notif-1', description: 'Unique notification ID' })
  id!: string;

  @ApiProperty({ example: 'user-123', description: 'User ID' })
  userId!: string;

  @ApiProperty({ example: 'deadline', description: 'Notification category' })
  type!: NotificationCategory;

  @ApiProperty({ example: 'Upcoming Deadline: Criminal Law Essay', description: 'Title' })
  title!: string;

  @ApiProperty({ example: 'Submission required by midnight for the Case Analysis module.', description: 'Message body' })
  message!: string;

  @ApiProperty({ example: '2h ago', description: 'Relative timestamp string' })
  timeAgo!: string;

  @ApiProperty({ example: false, description: 'Read status' })
  isRead!: boolean;

  @ApiProperty({ example: '2026-08-20T15:00:00.000Z', description: 'ISO creation timestamp' })
  createdAt!: string;
}

export class GroupedNotificationsDto {
  @ApiProperty({ type: [NotificationItemDto], description: 'Notifications created today' })
  today!: NotificationItemDto[];

  @ApiProperty({ type: [NotificationItemDto], description: 'Notifications created earlier' })
  earlier!: NotificationItemDto[];
}
