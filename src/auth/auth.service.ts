import {
  Injectable,
  Inject,
  BadRequestException,
  UnauthorizedException,
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';
import type { SupabaseClient } from '@supabase/supabase-js';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { UserRole } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly configService: ConfigService,
  ) {}

  private createPublicAuthClient() {
    return createClient(
      this.configService.get<string>('supabase.url')!,
      this.configService.get<string>('supabase.anonKey')!,
      { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
    );
  }

  /**
   * Helper to map raw Supabase user object to a clean, minimal contract.
   */
  private mapUser(user: any) {
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      fullName: user.user_metadata?.full_name || null,
      role: user.user_metadata?.role || null,
      createdAt: user.created_at,
    };
  }

  /**
   * Helper to map raw Supabase session to a clean contract (excluding the nested raw user).
   */
  private mapSession(session: any) {
    if (!session) return null;
    return {
      access_token: session.access_token,
      token_type: session.token_type,
      expires_in: session.expires_in,
      expires_at: session.expires_at,
      refresh_token: session.refresh_token,
    };
  }

  // REGISTER
  async register(
    email: string,
    password: string,
    fullName: string,
    role: string,
  ) {
    try {
      if (!Object.values(UserRole).includes(role as UserRole)) {
        throw new BadRequestException(
          `Invalid role: "${role}". Valid options are: ${Object.values(UserRole).join(', ')}`,
        );
      }
      if (role === UserRole.ADMIN) {
        throw new BadRequestException('Administrator accounts cannot be created through public registration.');
      }

      const { data, error } = await this.createPublicAuthClient().auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role,
          },
        },
      });

      if (error) {
        throw new BadRequestException(error.message);
      }

      return {
        message:
          'Registration successful. Check your email to verify your account.',
        user: this.mapUser(data.user),
      };
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      }
      throw new InternalServerErrorException(
        err.message ||
          'Authentication service is temporarily unavailable. Please try again later.',
      );
    }
  }

  // LOGIN
  async login(email: string, password: string) {
    try {
      const { data, error } = await this.createPublicAuthClient().auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw new UnauthorizedException(error.message);
      }

      return {
        message: 'Login successful',
        user: this.mapUser(data.user),
        session: this.mapSession(data.session),
      };
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      }
      throw new InternalServerErrorException(
        err.message ||
          'Authentication service is temporarily unavailable. Please try again later.',
      );
    }
  }

  // VERIFY OTP
  async verifyOtp(email: string, token: string) {
    try {
      const { data, error } = await this.createPublicAuthClient().auth.verifyOtp({
        email,
        token,
        type: 'signup',
      });

      if (error) {
        throw new BadRequestException(error.message);
      }

      return {
        message: 'Email verified successfully',
        user: this.mapUser(data.user),
        session: this.mapSession(data.session),
      };
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      }
      throw new InternalServerErrorException(
        err.message ||
          'Authentication service is temporarily unavailable. Please try again later.',
      );
    }
  }

  // FORGOT PASSWORD
  async forgotPassword(email: string) {
    try {
      const { error } = await this.createPublicAuthClient().auth.resetPasswordForEmail(email);

      if (error) {
        throw new BadRequestException(error.message);
      }

      return {
        message: 'Password reset email sent. Check your inbox.',
      };
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      }
      throw new InternalServerErrorException(
        err.message ||
          'Authentication service is temporarily unavailable. Please try again later.',
      );
    }
  }

  // RESET PASSWORD
  async resetPassword(
    accessToken: string,
    refreshToken: string,
    newPassword: string,
  ) {
    try {
      const publicAuth = this.createPublicAuthClient().auth;
      const { error: sessionError } = await publicAuth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      if (sessionError) {
        throw new UnauthorizedException(sessionError.message);
      }

      const { data, error } = await publicAuth.updateUser({
        password: newPassword,
      });

      if (error) {
        throw new BadRequestException(error.message);
      }

      return {
        message: 'Password reset successful',
        user: this.mapUser(data.user),
      };
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      }
      throw new InternalServerErrorException(
        err.message ||
          'Authentication service is temporarily unavailable. Please try again later.',
      );
    }
  }

  // LOGOUT
  async logout(accessToken: string) {
    const { error } = await this.supabase.auth.admin.signOut(accessToken, 'local');
    if (error) throw new InternalServerErrorException(`Could not revoke the session: ${error.message}`);
    return { message: 'Logged out successfully. Discard the access and refresh tokens on the client.' };
  }

  // CHANGE PASSWORD
  async changePassword(
    userId: string,
    email: string,
    currentPassword: string,
    newPassword: string,
  ) {
    try {
      if (!currentPassword || !newPassword) {
        throw new BadRequestException('Current password and new password are required.');
      }

      if (!email) throw new UnauthorizedException('Authenticated account email is unavailable.');
      const verifyClient = this.createPublicAuthClient();
      const { data: verified, error: verifyError } = await verifyClient.auth.signInWithPassword({ email, password: currentPassword });
      if (verifyError || verified.user?.id !== userId) throw new UnauthorizedException('Current password is incorrect.');

      const { data, error } = await this.supabase.auth.admin.updateUserById(userId, { password: newPassword });
      if (error) throw new BadRequestException(error.message);

      return {
        message: 'Password updated successfully.',
        user: this.mapUser(data.user),
      };
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      }
      throw new InternalServerErrorException(
        err.message ||
          'Authentication service is temporarily unavailable. Please try again later.',
      );
    }
  }

  // RESEND OTP/VERIFICATION
  async resendOtp(email: string) {
    try {
      const { error } = await this.createPublicAuthClient().auth.resend({
        type: 'signup',
        email,
      });

      if (error) {
        throw new BadRequestException(error.message);
      }

      return {
        message: 'Verification code/link resent successfully.',
      };
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      }
      throw new InternalServerErrorException(
        err.message ||
          'Authentication service is temporarily unavailable. Please try again later.',
      );
    }
  }
}
