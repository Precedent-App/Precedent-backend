import { Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';

/**
 * AuthController
 * 
 * Future responsibilities:
 * - Expose endpoints for Login, Register, Logout, Password Reset, and Token Refresh.
 * - Delegate business logic execution to AuthService.
 * - Consume DTOs for payload validation.
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(): Promise<string> {
    return this.authService.login();
  }

  @Post('register')
  async register(): Promise<string> {
    return this.authService.register();
  }
}
