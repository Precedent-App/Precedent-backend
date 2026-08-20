import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserRole } from './auth.dto';

describe('AuthController', () => {
  let controller: AuthController;
  let service: AuthService;

  const mockAuthService = {
    register: jest.fn().mockResolvedValue({ message: 'Registration successful' }),
    login: jest.fn().mockResolvedValue({ message: 'Login successful' }),
    changePassword: jest.fn().mockResolvedValue({ message: 'Password updated' }),
    verifyOtp: jest.fn().mockResolvedValue({ message: 'Email verified' }),
    resendOtp: jest.fn().mockResolvedValue({ message: 'OTP resent' }),
    forgotPassword: jest.fn().mockResolvedValue({ message: 'Email sent' }),
    resetPassword: jest.fn().mockResolvedValue({ message: 'Password reset' }),
    logout: jest.fn().mockResolvedValue({ message: 'Logged out' }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should delegate register call to authService', async () => {
      const dto = {
        email: 'test@example.com',
        password: 'password123',
        full_name: 'Test User',
        role: UserRole.LAWYER,
      };

      const result = await controller.register(dto as any);

      expect(service.register).toHaveBeenCalledWith(
        dto.email,
        dto.password,
        dto.full_name,
        dto.role,
      );
      expect(result).toEqual({ message: 'Registration successful' });
    });
  });

  describe('login', () => {
    it('should delegate login call to authService', async () => {
      const dto = { email: 'test@example.com', password: 'password123' };

      const result = await controller.login(dto);

      expect(service.login).toHaveBeenCalledWith(dto.email, dto.password);
      expect(result).toEqual({ message: 'Login successful' });
    });
  });

  describe('changePassword', () => {
    it('should delegate changePassword call to authService using req.user', async () => {
      const req = { user: { id: 'user-123' } };
      const dto = { currentPassword: 'Old', newPassword: 'New', confirmPassword: 'New' };

      const result = await controller.changePassword(req, dto);

      expect(service.changePassword).toHaveBeenCalledWith('user-123', 'Old', 'New');
      expect(result).toEqual({ message: 'Password updated' });
    });
  });

  describe('verifyOtp', () => {
    it('should delegate verifyOtp call to authService', async () => {
      const dto = { email: 'test@example.com', token: '123456' };

      const result = await controller.verifyOtp(dto);

      expect(service.verifyOtp).toHaveBeenCalledWith(dto.email, dto.token);
      expect(result).toEqual({ message: 'Email verified' });
    });
  });

  describe('resendOtp', () => {
    it('should delegate resendOtp call to authService', async () => {
      const dto = { email: 'test@example.com' };

      const result = await controller.resendOtp(dto);

      expect(service.resendOtp).toHaveBeenCalledWith(dto.email);
      expect(result).toEqual({ message: 'OTP resent' });
    });
  });

  describe('forgotPassword', () => {
    it('should delegate forgotPassword call to authService', async () => {
      const dto = { email: 'test@example.com' };

      const result = await controller.forgotPassword(dto);

      expect(service.forgotPassword).toHaveBeenCalledWith(dto.email);
      expect(result).toEqual({ message: 'Email sent' });
    });
  });

  describe('resetPassword', () => {
    it('should extract tokens from cookies and delegate resetPassword call to authService', async () => {
      const dto = { new_password: 'newPassword123' };
      const req = {
        cookies: {
          access_token: 'acc-tok',
          refresh_token: 'ref-tok',
        },
      };

      const result = await controller.resetPassword(dto, req);

      expect(service.resetPassword).toHaveBeenCalledWith('acc-tok', 'ref-tok', 'newPassword123');
      expect(result).toEqual({ message: 'Password reset' });
    });
  });

  describe('logout', () => {
    it('should delegate logout call to authService', async () => {
      const result = await controller.logout();

      expect(service.logout).toHaveBeenCalled();
      expect(result).toEqual({ message: 'Logged out' });
    });
  });
});
