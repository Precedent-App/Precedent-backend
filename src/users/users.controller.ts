import { Controller, Get, Patch, Param, Body, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService, UserProfile } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@ApiTags('Client - User Profile')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile (Personal Info & Academic Details)' })
  @ApiResponse({ status: 200, description: 'User profile retrieved successfully.' })
  async getProfile(@Req() req: any): Promise<UserProfile> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.usersService.getProfile(userId);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile (Personal Info & Academic Details)' })
  @ApiResponse({ status: 200, description: 'User profile updated successfully.' })
  async updateProfile(@Req() req: any, @Body() dto: UpdateProfileDto): Promise<UserProfile> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.usersService.updateProfile(userId, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Fetch user details by ID' })
  async findOne(@Param('id') id: string): Promise<string> {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update user account by ID' })
  async update(@Param('id') id: string): Promise<string> {
    return this.usersService.update(id);
  }
}
