import { Controller, Get, Patch, Param, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { GroupedNotificationsDto, NotificationItemDto } from './dto/notification-response.dto';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';

@ApiTags('Client - Notifications')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get grouped notifications (TODAY vs EARLIER) for current user' })
  async getNotifications(@Req() req: any): Promise<GroupedNotificationsDto> {
    const userId = req.user.id;
    return this.notificationsService.getNotifications(userId);
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Mark all notifications as read for current user' })
  async markAllAsRead(@Req() req: any): Promise<{ message: string; count: number }> {
    const userId = req.user.id;
    return this.notificationsService.markAllAsRead(userId);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark a single notification as read' })
  async markAsRead(@Req() req: any, @Param('id') id: string): Promise<NotificationItemDto> {
    const userId = req.user.id;
    return this.notificationsService.markAsRead(userId, id);
  }
}
