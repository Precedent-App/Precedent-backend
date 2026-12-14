import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { SummariesService } from '../summaries/summaries.service';
import { PlannerService } from '../planner/planner.service';
import { DashboardSnapshotDto } from './dto/dashboard-snapshot.dto';

@Injectable()
export class DashboardService {
  constructor(
    private readonly usersService: UsersService,
    private readonly summariesService: SummariesService,
    private readonly plannerService: PlannerService,
  ) {}

  /**
   * Aggregate dashboard study snapshot for authenticated user.
   */
  async getSnapshot(userId: string): Promise<DashboardSnapshotDto> {
    const profile = await this.usersService.getProfile(userId);
    const firstName = profile.fullName ? profile.fullName.split(' ')[0] : 'User';

    const summariesCount = await this.summariesService.getSummariesCount(userId);
    const progressPercentage = await this.plannerService.getStudyProgressPercentage(userId);
    const nextExam = await this.plannerService.getNextUpcomingExam(userId);

    return {
      userGreeting: `Hello, ${firstName}`,
      summariesCount,
      progressPercentage,
      nextExam: nextExam ? { title: nextExam.title, date: nextExam.date } : null,
      isPremium: profile.isPremium,
    };
  }
}
