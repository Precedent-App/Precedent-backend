import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { BadRequestException, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { UserRole } from './auth.dto';

describe('AuthService', () => {
  let service: AuthService;

  const mockSupabaseAuth = {
    signUp: jest.fn(),
    signInWithPassword: jest.fn(),
    verifyOtp: jest.fn(),
    resetPasswordForEmail: jest.fn(),
    setSession: jest.fn(),
    updateUser: jest.fn(),
    signOut: jest.fn(),
    resend: jest.fn(),
  };

  const mockSupabaseClient = {
    auth: mockSupabaseAuth,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: SUPABASE_CLIENT,
          useValue: mockSupabaseClient,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user successfully with a valid role', async () => {
      mockSupabaseAuth.signUp.mockResolvedValue({
        data: {
          user: {
            id: 'user-123',
            email: 'test@example.com',
            user_metadata: { full_name: 'Test User', role: UserRole.LAWYER },
            created_at: '2026-08-01T00:00:00.000Z',
          },
        },
        error: null,
      });

      const result = await service.register(
        'test@example.com',
        'password123',
        'Test User',
        UserRole.LAWYER,
      );

      expect(mockSupabaseAuth.signUp).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        options: {
          data: { full_name: 'Test User', role: UserRole.LAWYER },
        },
      });
      expect(result.message).toContain('Registration successful');
      expect(result.user).toEqual({
        id: 'user-123',
        email: 'test@example.com',
        fullName: 'Test User',
        role: UserRole.LAWYER,
        createdAt: '2026-08-01T00:00:00.000Z',
      });
    });

    it('should throw BadRequestException if role is invalid', async () => {
      await expect(
        service.register('test@example.com', 'password123', 'Test User', 'INVALID_ROLE'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if supabase signUp returns error', async () => {
      mockSupabaseAuth.signUp.mockResolvedValue({
        data: null,
        error: { message: 'User already exists' },
      });

      await expect(
        service.register('test@example.com', 'password123', 'Test User', UserRole.LAWYER),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw InternalServerErrorException on unhandled exception', async () => {
      mockSupabaseAuth.signUp.mockRejectedValue(new Error('Database network error'));

      await expect(
        service.register('test@example.com', 'password123', 'Test User', UserRole.LAWYER),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('login', () => {
    it('should log in user successfully', async () => {
      mockSupabaseAuth.signInWithPassword.mockResolvedValue({
        data: {
          user: {
            id: 'user-123',
            email: 'test@example.com',
            user_metadata: { full_name: 'Test User', role: UserRole.LAWYER },
            created_at: '2026-08-01T00:00:00.000Z',
          },
          session: {
            access_token: 'acc-token',
            token_type: 'bearer',
            expires_in: 3600,
            expires_at: 1700000000,
            refresh_token: 'ref-token',
          },
        },
        error: null,
      });

      const result = await service.login('test@example.com', 'password123');

      expect(mockSupabaseAuth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(result.message).toBe('Login successful');
      expect(result.session?.access_token).toBe('acc-token');
    });

    it('should throw UnauthorizedException if credentials invalid', async () => {
      mockSupabaseAuth.signInWithPassword.mockResolvedValue({
        data: null,
        error: { message: 'Invalid login credentials' },
      });

      await expect(service.login('test@example.com', 'wrongpass')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('verifyOtp', () => {
    it('should verify OTP successfully', async () => {
      mockSupabaseAuth.verifyOtp.mockResolvedValue({
        data: {
          user: { id: 'user-123', email: 'test@example.com' },
          session: { access_token: 'acc-token' },
        },
        error: null,
      });

      const result = await service.verifyOtp('test@example.com', '123456');

      expect(mockSupabaseAuth.verifyOtp).toHaveBeenCalledWith({
        email: 'test@example.com',
        token: '123456',
        type: 'signup',
      });
      expect(result.message).toBe('Email verified successfully');
    });

    it('should throw BadRequestException on invalid token', async () => {
      mockSupabaseAuth.verifyOtp.mockResolvedValue({
        data: null,
        error: { message: 'Token expired' },
      });

      await expect(service.verifyOtp('test@example.com', '000000')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('forgotPassword', () => {
    it('should send reset email successfully', async () => {
      mockSupabaseAuth.resetPasswordForEmail.mockResolvedValue({ error: null });

      const result = await service.forgotPassword('test@example.com');

      expect(mockSupabaseAuth.resetPasswordForEmail).toHaveBeenCalledWith('test@example.com');
      expect(result.message).toContain('Password reset email sent');
    });

    it('should throw BadRequestException on error', async () => {
      mockSupabaseAuth.resetPasswordForEmail.mockResolvedValue({
        error: { message: 'User not found' },
      });

      await expect(service.forgotPassword('invalid@example.com')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('resetPassword', () => {
    it('should reset password successfully', async () => {
      mockSupabaseAuth.setSession.mockResolvedValue({ error: null });
      mockSupabaseAuth.updateUser.mockResolvedValue({
        data: { user: { id: 'user-123', email: 'test@example.com' } },
        error: null,
      });

      const result = await service.resetPassword('acc-tok', 'ref-tok', 'newPassword123');

      expect(mockSupabaseAuth.setSession).toHaveBeenCalledWith({
        access_token: 'acc-tok',
        refresh_token: 'ref-tok',
      });
      expect(mockSupabaseAuth.updateUser).toHaveBeenCalledWith({
        password: 'newPassword123',
      });
      expect(result.message).toBe('Password reset successful');
    });

    it('should throw UnauthorizedException if setSession fails', async () => {
      mockSupabaseAuth.setSession.mockResolvedValue({
        error: { message: 'Invalid session tokens' },
      });

      await expect(
        service.resetPassword('bad-acc', 'bad-ref', 'newPassword123'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw BadRequestException if updateUser fails', async () => {
      mockSupabaseAuth.setSession.mockResolvedValue({ error: null });
      mockSupabaseAuth.updateUser.mockResolvedValue({
        data: null,
        error: { message: 'Password is too weak' },
      });

      await expect(
        service.resetPassword('acc-tok', 'ref-tok', 'weak'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      mockSupabaseAuth.updateUser.mockResolvedValue({
        data: { user: { id: 'user-123', email: 'test@example.com' } },
        error: null,
      });

      const result = await service.changePassword('user-123', 'OldPass123!', 'NewPass123!');

      expect(mockSupabaseAuth.updateUser).toHaveBeenCalledWith({ password: 'NewPass123!' });
      expect(result.message).toContain('Password updated successfully');
    });

    it('should throw BadRequestException if passwords are missing', async () => {
      await expect(service.changePassword('user-123', '', '')).rejects.toThrow(BadRequestException);
    });
  });

  describe('logout', () => {
    it('should log out user successfully', async () => {
      mockSupabaseAuth.signOut.mockResolvedValue({ error: null });

      const result = await service.logout();

      expect(mockSupabaseAuth.signOut).toHaveBeenCalled();
      expect(result.message).toBe('Logged out successfully');
    });

    it('should throw UnauthorizedException if signOut fails', async () => {
      mockSupabaseAuth.signOut.mockResolvedValue({
        error: { message: 'Session expired' },
      });

      await expect(service.logout()).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('resendOtp', () => {
    it('should resend OTP successfully', async () => {
      mockSupabaseAuth.resend.mockResolvedValue({ error: null });

      const result = await service.resendOtp('test@example.com');

      expect(mockSupabaseAuth.resend).toHaveBeenCalledWith({
        type: 'signup',
        email: 'test@example.com',
      });
      expect(result.message).toContain('resent successfully');
    });

    it('should throw BadRequestException if resend fails', async () => {
      mockSupabaseAuth.resend.mockResolvedValue({
        error: { message: 'Rate limit exceeded' },
      });

      await expect(service.resendOtp('test@example.com')).rejects.toThrow(BadRequestException);
    });
  });
});
