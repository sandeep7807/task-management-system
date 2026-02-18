import { IsEmail, IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class LoginDto {
    @IsEmail()
    @IsNotEmpty()
    email!: string;

    @IsString()
    @IsNotEmpty()
    password!: string;
}

export class RegisterDto {
    @IsEmail()
    @IsNotEmpty()
    email!: string;

    @IsString()
    @IsNotEmpty()
    password!: string;

    @IsString()
    @IsNotEmpty()
    organizationId!: string;

    @IsOptional()
    @IsString()
    roleId?: string;
}

export class AuthResponseDto {
    @IsString()
    access_token!: string;

    user!: {
        id: string;
        email: string;
        role: string;
        organizationId: string;
    };
}
