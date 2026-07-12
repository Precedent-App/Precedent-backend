import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

/**
 * UsersModule
 * 
 * Future responsibilities:
 * - Register UsersController and UsersService.
 * - Import database mapping features for user persistence.
 * - Export UsersService to make user records available to other modules (like Auth).
 */
@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
