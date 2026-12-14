import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength, Matches, IsOptional, IsBoolean } from 'class-validator';

export enum UserRole {
  STUDENT = 'student',
  LAWYER = 'lawyer',
  ADMIN = 'admin',
}

export class RegisterDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'The email address of the user',
  })
  @IsNotEmpty()
  email!: string;

  @ApiProperty({
    example: 'SecurePassword123!',
    description: 'The password of the user',
  })
  @IsNotEmpty()
  @MinLength(8)
  password!: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'The full name of the user',
  })
  @IsNotEmpty()
  full_name!: string;

  @ApiProperty({
    enum: UserRole,
    example: UserRole.STUDENT,
    description: 'The role assigned to the user',
  })
  @IsNotEmpty()
  role!: UserRole;

  @ApiPropertyOptional({ example: 'Male', description: 'User gender' })
  @IsOptional()
  gender?: string;

  @ApiPropertyOptional({ example: 'University of Ilesa', description: 'School or university name' })
  @IsOptional()
  school?: string;

  @ApiPropertyOptional({ example: true, description: 'Whether currently enrolled in law school' })
  @IsOptional()
  @IsBoolean()
  isInLawSchool?: boolean;

  @ApiPropertyOptional({ example: 'LL.B. Candidate', description: 'Academic level' })
  @IsOptional()
  academicLevel?: string;

  @ApiPropertyOptional({ example: 'Nigeria', description: 'Country of residence' })
  @IsOptional()
  country?: string;

  @ApiPropertyOptional({ example: '+234 812 8075 982', description: 'Phone number' })
  @IsOptional()
  phone?: string;
}

export class LoginDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'The email address of the user',
  })
  @IsNotEmpty()
  email!: string;

  @ApiProperty({
    example: 'SecurePassword123!',
    description: 'The password of the user',
  })
  @IsNotEmpty()
  password!: string;
}

export class ChangePasswordDto {
  @ApiProperty({
    example: 'OldSecurePassword123!',
    description: 'Current password of the user',
  })
  @IsNotEmpty()
  @IsString()
  currentPassword!: string;

  @ApiProperty({
    example: 'NewStrongPassword123!',
    description: 'New password satisfying length (8+), uppercase, and number constraints',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain at least 8 characters, one uppercase letter, and one number.',
  })
  newPassword!: string;

  @ApiProperty({
    example: 'NewStrongPassword123!',
    description: 'Confirmation of the new password',
  })
  @IsNotEmpty()
  @IsString()
  confirmPassword!: string;
}

export class Verify2faDto {
  @ApiProperty({
    example: 'email',
    description: '2FA verification method: email or biometric',
  })
  @IsNotEmpty()
  method!: 'email' | 'biometric';

  @ApiPropertyOptional({
    example: '123456',
    description: '6-digit OTP code for email verification',
  })
  @IsOptional()
  code?: string;
}

export class VerifyOtpDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'The email address of the user',
  })
  @IsNotEmpty()
  email!: string;

  @ApiProperty({
    example: '123456',
    description: 'The 6-digit numeric verification code',
  })
  @IsNotEmpty()
  token!: string;
}

export class ForgetPasswordDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'The email address of the user',
  })
  @IsNotEmpty()
  email!: string;
}

export class ResetPasswordDto {
  @ApiProperty({
    example: 'NewSecurePassword123!',
    description: 'The new password for the user account',
  })
  @IsNotEmpty()
  new_password!: string;

  @ApiPropertyOptional({ description: 'Access token from the Supabase password recovery session' })
  @IsOptional()
  access_token?: string;

  @ApiPropertyOptional({ description: 'Refresh token from the Supabase password recovery session' })
  @IsOptional()
  refresh_token?: string;
}

export class ResendOtpDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'The email address of the user',
  })
  @IsNotEmpty()
  email!: string;
}
