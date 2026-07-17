export enum UserRole {
    STUDENT= 'student',
    LAWYER = 'lawyer',
    ADMIN = 'admin'
}

export class RegisterDto {
    email!: string;
    password!: string;
    full_name!: string;
    role!: UserRole;
}

export class LoginDto {
    email!: string;
    password!: string;
}

export class VerifyOtpDto {
    email!: string;
    token!: string;
}

export class ForgetPasswordDto {
    email!: string;
}

export class ResetPasswordDto {
    new_password!: string;
}

export class ResendOtpDto {
    email!: string;
}