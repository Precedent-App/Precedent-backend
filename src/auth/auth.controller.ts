import { Controller, Post, Body, Req, UseGuards, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, VerifyOtpDto, ForgetPasswordDto, ResetPasswordDto, ResendOtpDto, ChangePasswordDto } from './auth.dto';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';

@ApiTags('Client - Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user account with role and optional academic details' })
  @ApiResponse({ status: 201, description: 'User account successfully registered.' })
  @ApiResponse({ status: 400, description: 'Invalid role or registration data.' })
  async register(@Body() dto: RegisterDto){
    return this.authService.register(dto.email, dto.password, dto.full_name, dto.role);
  }

  @Post('login')
  @ApiOperation({ summary: 'Log in with email and password' })
  @ApiResponse({ status: 200, description: 'Login successful. Returns user profile and tokens.' })
  @ApiResponse({ status: 401, description: 'Invalid credentials.' })
  async login(@Body() dto: LoginDto){
    return this.authService.login(dto.email, dto.password);
  }

  @Post('change-password')
  @UseGuards(SupabaseAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change password for authenticated user' })
  @ApiResponse({ status: 200, description: 'Password changed successfully.' })
  @ApiResponse({ status: 400, description: 'Password policy validation failed or invalid current password.' })
  async changePassword(@Req() req: any, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(req.user.id, req.user.email, dto.currentPassword, dto.newPassword);
  }

  @Post('verify-otp')
  @ApiOperation({ summary: 'Verify email registration OTP token' })
  @ApiResponse({ status: 200, description: 'Email verified successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid or expired OTP token.' })
  async verifyOtp(@Body() dto: VerifyOtpDto){
    return this.authService.verifyOtp(dto.email, dto.token);
  }

  @Post('resend-otp')
  @ApiOperation({ summary: 'Resend verification OTP email' })
  @ApiResponse({ status: 200, description: 'Verification OTP resent.' })
  async resendOtp(@Body() dto: ResendOtpDto){
    return this.authService.resendOtp(dto.email);
  }

  @Post('forgot-password')
  @ApiOperation({ summary: 'Request password reset email' })
  @ApiResponse({ status: 200, description: 'Password reset link sent.' })
  async forgotPassword(@Body() dto: ForgetPasswordDto){
    return this.authService.forgotPassword(dto.email);
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Reset password using token' })
  @ApiResponse({ status: 200, description: 'Password reset successfully.' })
  async resetPassword(@Body() dto: ResetPasswordDto, @Req() req: any){
    const accessToken = dto.access_token || req.cookies?.access_token;
    const refreshToken = dto.refresh_token || req.cookies?.refresh_token;
    if (!accessToken || !refreshToken) {
      throw new BadRequestException('Recovery access and refresh tokens are required.');
    }
    return this.authService.resetPassword(accessToken,refreshToken, dto.new_password);
  }

  @Post('logout')
  @UseGuards(SupabaseAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Log out authenticated user session' })
  @ApiResponse({ status: 200, description: 'Session ended successfully.' })
  async logout(@Req() req: any){
    const accessToken = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    return this.authService.logout(accessToken);
  }
}
