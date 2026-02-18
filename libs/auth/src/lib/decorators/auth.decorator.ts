import { applyDecorators, UseGuards } from '@nestjs/common';
import { Roles } from './roles.decorator';

export function Auth(...roles: string[]) {
    return applyDecorators(
        Roles(...roles),
        // Guards will be applied in the backend implementation
    );
}
