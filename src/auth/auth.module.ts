import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

/**
 * AuthModule
 * 
 * Future responsibilities:
 * - Register AuthController and AuthService.
 * - Import PassportModule / JwtModule for token signing.
 * - Configure authentication strategy providers (e.g. JWT, local, OAuth).
 * - Export AuthService for use in other modules.
 */
@Module({
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
