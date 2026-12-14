import { Controller, Get, Patch, Param, Body, Req, UseGuards, ForbiddenException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService, UserProfile } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';

@ApiTags('Client - User Profile')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile (Personal Info & Academic Details)' })
  @ApiResponse({ status: 200, description: 'User profile retrieved successfully.' })
  async getProfile(@Req() req: any): Promise<UserProfile> {
    return this.usersService.getProfile(req.user.id, req.user.email);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile (Personal Info & Academic Details)' })
  @ApiResponse({ status: 200, description: 'User profile updated successfully.' })
  async updateProfile(@Req() req: any, @Body() dto: UpdateProfileDto): Promise<UserProfile> {
    return this.usersService.updateProfile(req.user.id, dto, req.user.email);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Fetch user details by ID' })
  async findOne(@Req() req: any, @Param('id') id: string): Promise<UserProfile> {
    if (id !== req.user.id) throw new ForbiddenException();
    return this.usersService.getProfile(req.user.id, req.user.email);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update user account by ID' })
  async update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateProfileDto): Promise<UserProfile> {
    if (id !== req.user.id) throw new ForbiddenException();
    return this.usersService.updateProfile(req.user.id, dto, req.user.email);
  }
}
