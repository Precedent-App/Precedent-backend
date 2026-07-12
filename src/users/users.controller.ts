import { Controller, Get, Param, Patch } from '@nestjs/common';
import { UsersService } from './users.service';

/**
 * UsersController
 * 
 * Future responsibilities:
 * - Expose endpoints to query, update, and manage user accounts.
 * - Protect routes with Roles/Guards (e.g. only Admins can list users).
 * - Extract user ID from authenticated request session.
 */
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<string> {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string): Promise<string> {
    return this.usersService.update(id);
  }
}
