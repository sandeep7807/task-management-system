import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '@task-mgmt/auth';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!requiredRoles) {
            return true;
        }

        const { user } = context.switchToHttp().getRequest();

        if (!user) {
            console.log('RolesGuard: No user found in request');
            return false;
        }

        const hasRole = requiredRoles.some((role) => user.role?.name === role);
        console.log(`RolesGuard: User ${user.email} with role ${user.role?.name} required roles [${requiredRoles.join(', ')}] - Result: ${hasRole}`);
        return hasRole;
    }
}
