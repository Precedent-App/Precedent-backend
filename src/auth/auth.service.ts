import { Injectable, Inject, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from 'src/supabase/supabase.provider';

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
  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient
  ) {}

  //REGISTER
  async register(email: string, password: string, fullName: string, role: string) {
    const { data, error} = await this.supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName, role
        },
      },
    });

    if (error) {
      throw new BadRequestException(error.message);
    }
    return {
      message: "Registration successful. Check your email to verify your account.", user: data.user
    };
  }

  //LOGIN
  async login(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw new UnauthorizedException(error.message);
    }
    return {
      message: "Login successful",
      user: data.user,
      session: data.session
    };
  }

  //VERIFY OTP
  async verifyOtp(email: string, token: string) {
    const { data, error } = await this.supabase.auth.verifyOtp({
      email, token, type: 'signup'
    });

    if (error) {
      throw new BadRequestException(error.message);
    }
    
    return {
      message: "Email verified successfully",
      user: data.user,
      session: data.session,
    };
  }

  //FORGOT PASSWORD
  async forgotPassword(email: string) {
    const { error } = await this.supabase.auth.resetPasswordForEmail(email);

    if (error) {
      throw new BadRequestException(error.message);
    }
    
    return {
      message: "Password reset email sent. Check your inbox."
    };
  }

  //RESET PASSWORD 
  async resetPassword(accessToken: string, refreshToken: string, newPassword: string) {
    const { error: sessionError } = await this.supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken
    });

    if (sessionError) {
      throw new UnauthorizedException(sessionError.message);
    }
    // Now update the password
    const { data, error } = await this.supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      throw new BadRequestException(error.message);
    }
    
    return {
      message: "Password reset successful",
      user: data.user,
    };
  }

  // LOGOUT
  async logout() {
    const { error } = await this.supabase.auth.signOut();

    if (error) {
      throw new UnauthorizedException(error.message);
    }

    return {
      message: "Logged out successfully"
    };
  }

}
