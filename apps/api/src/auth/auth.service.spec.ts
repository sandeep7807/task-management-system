import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { User } from '../database/entities/user.entity';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
    let service: AuthService;
    let userRepository: Repository<User>;
    let jwtService: JwtService;

    const mockUserRepository = {
        findOne: jest.fn(),
        create: jest.fn(),
        save: jest.fn(),
    };

    const mockJwtService = {
        sign: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                {
                    provide: getRepositoryToken(User),
                    useValue: mockUserRepository,
                },
                {
                    provide: JwtService,
                    useValue: mockJwtService,
                },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
        userRepository = module.get<Repository<User>>(getRepositoryToken(User));
        jwtService = module.get<JwtService>(JwtService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('login', () => {
        it('should return access token and user data for valid credentials', async () => {
            const mockUser = {
                id: 'user-id',
                email: 'test@example.com',
                password: await bcrypt.hash('password123', 10),
                organizationId: 'org-id',
                role: { name: 'Admin', id: 'role-id' },
                organization: { id: 'org-id', name: 'Test Org' },
                validatePassword: jest.fn().mockResolvedValue(true),
            };

            mockUserRepository.findOne.mockResolvedValue(mockUser);
            mockJwtService.sign.mockReturnValue('mock-jwt-token');

            const result = await service.login({
                email: 'test@example.com',
                password: 'password123',
            });

            expect(result).toEqual({
                access_token: 'mock-jwt-token',
                user: {
                    id: 'user-id',
                    email: 'test@example.com',
                    role: 'Admin',
                    organizationId: 'org-id',
                },
            });

            expect(mockUserRepository.findOne).toHaveBeenCalledWith({
                where: { email: 'test@example.com' },
                relations: ['role', 'organization'],
            });
        });

        it('should throw UnauthorizedException for invalid email', async () => {
            mockUserRepository.findOne.mockResolvedValue(null);

            await expect(
                service.login({
                    email: 'invalid@example.com',
                    password: 'password123',
                }),
            ).rejects.toThrow(UnauthorizedException);
        });

        it('should throw UnauthorizedException for invalid password', async () => {
            const mockUser = {
                id: 'user-id',
                email: 'test@example.com',
                password: await bcrypt.hash('password123', 10),
                validatePassword: jest.fn().mockResolvedValue(false),
            };

            mockUserRepository.findOne.mockResolvedValue(mockUser);

            await expect(
                service.login({
                    email: 'test@example.com',
                    password: 'wrongpassword',
                }),
            ).rejects.toThrow(UnauthorizedException);
        });
    });

    describe('register', () => {
        it('should create new user and return access token', async () => {
            const newUser = {
                email: 'newuser@example.com',
                password: 'password123',
                organizationId: 'org-id',
                roleId: 'role-id',
            };

            const savedUser = {
                id: 'new-user-id',
                ...newUser,
                role: { name: 'Viewer', id: 'role-id' },
                organization: { id: 'org-id', name: 'Test Org' },
            };

            mockUserRepository.findOne.mockResolvedValueOnce(null); // No existing user
            mockUserRepository.create.mockReturnValue(newUser);
            mockUserRepository.save.mockResolvedValue(newUser);
            mockUserRepository.findOne.mockResolvedValueOnce(savedUser); // After save
            mockJwtService.sign.mockReturnValue('mock-jwt-token');

            const result = await service.register(newUser);

            expect(result).toEqual({
                access_token: 'mock-jwt-token',
                user: {
                    id: 'new-user-id',
                    email: 'newuser@example.com',
                    role: 'Viewer',
                    organizationId: 'org-id',
                },
            });
        });

        it('should throw UnauthorizedException if user already exists', async () => {
            const existingUser = {
                id: 'existing-id',
                email: 'existing@example.com',
            };

            mockUserRepository.findOne.mockResolvedValue(existingUser);

            await expect(
                service.register({
                    email: 'existing@example.com',
                    password: 'password123',
                    organizationId: 'org-id',
                    roleId: 'role-id',
                }),
            ).rejects.toThrow(UnauthorizedException);
        });
    });
});
