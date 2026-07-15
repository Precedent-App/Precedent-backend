import { Controller, Post, Body, Res, Req } from '@nestjs/common';
// import { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ForgetPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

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

  @Post('register')
  async register(@Body() dto: RegisterDto){
    return this.authService.register(dto.email, dto.password, dto.full_name, dto.role);
  }

  @Post('login')
  async login(@Body() dto: LoginDto){
    return this.authService.login(dto.email, dto.password);
  }

  @Post('verify-otp')
  async verifyOtp(@Body() dto: VerifyOtpDto){
    return this.authService.verifyOtp(dto.email, dto.token);
  }

  @Post('forgot-password')
  async forgotPassword(@Body() dto: ForgetPasswordDto){
    return this.authService.forgotPassword(dto.email);
  }

  @Post('reset-password')
  async resetPassword(@Body() dto: ResetPasswordDto, @Req() req: any){
    const accessToken = req.cookies['access_token'];
    const refreshToken = req.cookies['refresh_token'];
    return this.authService.resetPassword(accessToken,refreshToken, dto.new_password);
  }

  @Post('logout')
  async logout(){
    return this.authService.logout();
  }
}
