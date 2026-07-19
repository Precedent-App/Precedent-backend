import { ApiProperty } from '@nestjs/swagger';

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
  email!: string;

  @ApiProperty({
    example: 'SecurePassword123!',
    description: 'The password of the user',
  })
  password!: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'The full name of the user',
  })
  full_name!: string;

  @ApiProperty({
    enum: UserRole,
    example: UserRole.STUDENT,
    description: 'The role assigned to the user',
  })
  role!: UserRole;
}

export class LoginDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'The email address of the user',
  })
  email!: string;

  @ApiProperty({
    example: 'SecurePassword123!',
    description: 'The password of the user',
  })
  password!: string;
}

export class VerifyOtpDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'The email address of the user',
  })
  email!: string;

  @ApiProperty({
    example: '123456',
    description: 'The 6-digit numeric verification code',
  })
  token!: string;
}

export class ForgetPasswordDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'The email address of the user',
  })
  email!: string;
}

export class ResetPasswordDto {
  @ApiProperty({
    example: 'NewSecurePassword123!',
    description: 'The new password for the user account',
  })
  new_password!: string;
}

export class ResendOtpDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'The email address of the user',
  })
  email!: string;
}