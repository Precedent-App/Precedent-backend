import { Injectable } from '@nestjs/common';

/**
 * AuthService
 * 
 * Future responsibilities:
 * - Register users
 * - Login (Issue JWTs / manage sessions)
 * - Verify Supabase JWT tokens
 * - Password reset orchestration
 * - Email verification and user confirmation
 * - Integration with UsersService to fetch/provision user records
 */
@Injectable()
export class AuthService {
  /**
   * Placeholder for user login flow.
   */
  async login(): Promise<string> {
    return 'AuthService.login placeholder';
  }

  /**
   * Placeholder for user registration flow.
   */
  async register(): Promise<string> {
    return 'AuthService.register placeholder';
  }
}
