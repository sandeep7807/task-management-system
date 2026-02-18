import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { LoginDto, RegisterDto, AuthResponseDto } from '@task-mgmt/data';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        private jwtService: JwtService,
    ) { }

    async login(loginDto: LoginDto): Promise<AuthResponseDto> {
        const user = await this.userRepository.findOne({
            where: { email: loginDto.email },
            relations: ['role', 'organization'],
        });

        if (!user || !(await user.validatePassword(loginDto.password))) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const payload = { email: user.email, sub: user.id };
        const access_token = this.jwtService.sign(payload);

        return {
            access_token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role.name,
                organizationId: user.organizationId,
            },
        };
    }

    async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
        const existingUser = await this.userRepository.findOne({
            where: { email: registerDto.email },
        });

        if (existingUser) {
            throw new UnauthorizedException('User already exists');
        }

        const user = this.userRepository.create({
            email: registerDto.email,
            password: registerDto.password,
            organizationId: registerDto.organizationId,
            roleId: registerDto.roleId || 'viewer-role-id', // Default to viewer
        });

        await this.userRepository.save(user);

        const savedUser = await this.userRepository.findOne({
            where: { id: user.id },
            relations: ['role', 'organization'],
        });

        const payload = { email: savedUser.email, sub: savedUser.id };
        const access_token = this.jwtService.sign(payload);

        return {
            access_token,
            user: {
                id: savedUser.id,
                email: savedUser.email,
                role: savedUser.role.name,
                organizationId: savedUser.organizationId,
            },
        };
    }
}
