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