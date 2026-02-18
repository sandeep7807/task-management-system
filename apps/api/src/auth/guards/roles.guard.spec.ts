import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { ROLES_KEY } from '@task-mgmt/auth';

describe('RolesGuard', () => {
    let guard: RolesGuard;
    let reflector: Reflector;

    beforeEach(() => {
        reflector = new Reflector();
        guard = new RolesGuard(reflector);
    });

    const createMockExecutionContext = (user: any, roles?: string[]): ExecutionContext => {
        const mockContext = {
            switchToHttp: jest.fn().mockReturnValue({
                getRequest: jest.fn().mockReturnValue({ user }),
            }),
            getHandler: jest.fn(),
            getClass: jest.fn(),
        } as unknown as ExecutionContext;

        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(roles);

        return mockContext;
    };

    it('should allow access if no roles are required', () => {
        const context = createMockExecutionContext({ id: 'user-id' }, undefined);

        expect(guard.canActivate(context)).toBe(true);
    });

    it('should allow access if user has required role', () => {
        const user = {
            id: 'user-id',
            role: { name: 'Admin' },
        };
        const context = createMockExecutionContext(user, ['Admin', 'Owner']);

        expect(guard.canActivate(context)).toBe(true);
    });

    it('should deny access if user does not have required role', () => {
        const user = {
            id: 'user-id',
            role: { name: 'Viewer' },
        };
        const context = createMockExecutionContext(user, ['Admin', 'Owner']);

        expect(guard.canActivate(context)).toBe(false);
    });

    it('should deny access if user is not authenticated', () => {
        const context = createMockExecutionContext(null, ['Admin']);

        expect(guard.canActivate(context)).toBe(false);
    });

    it('should deny access if user has no role', () => {
        const user = {
            id: 'user-id',
            role: null,
        };
        const context = createMockExecutionContext(user, ['Admin']);

        expect(guard.canActivate(context)).toBe(false);
    });

    it('should allow Owner role access', () => {
        const user = {
            id: 'user-id',
            role: { name: 'Owner' },
        };
        const context = createMockExecutionContext(user, ['Owner', 'Admin', 'Viewer']);

        expect(guard.canActivate(context)).toBe(true);
    });

    it('should allow Viewer role access when Viewer is in required roles', () => {
        const user = {
            id: 'user-id',
            role: { name: 'Viewer' },
        };
        const context = createMockExecutionContext(user, ['Owner', 'Admin', 'Viewer']);

        expect(guard.canActivate(context)).toBe(true);
    });
});
