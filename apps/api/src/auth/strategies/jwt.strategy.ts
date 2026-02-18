import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { User } from '../../database/entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        private configService: ConfigService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_SECRET') || 'your-secret-key-change-in-production',
        });
    }

    async validate(payload: any) {
        console.log('JwtStrategy: Validating payload:', payload);
        const user = await this.userRepository.findOne({
            where: { id: payload.sub },
            relations: ['role', 'organization'],
        });
        if (!user) {
            console.log('JwtStrategy: User not found for id:', payload.sub);
        } else {
            console.log('JwtStrategy: User found:', user.email, 'Role:', user.role?.name);
        }
        return user;
    }
}
