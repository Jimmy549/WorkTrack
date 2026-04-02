import { SetMetadata } from '@nestjs/common';
import { Role } from '../constants/roles.enum';

/**
 * @Roles(Role.Admin, Role.Manager)
 * Attach this decorator to any controller method that should be
 * restricted to specific roles. Works together with RolesGuard.
 */
export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
