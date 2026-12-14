import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { SupabaseModule } from '../supabase/supabase.module';

/**
 * UsersModule
 * 
 * Future responsibilities:
 * - Register UsersController and UsersService.
 * - Import database mapping features for user persistence.
 * - Export UsersService to make user records available to other modules (like Auth).
 */
@Module({
  imports: [SupabaseModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
