import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';

import {
  AuthenticatedContext,
} from './auth.guard';

import {
  TenantContext,
} from './tenant-context';

interface TenantRequest {
  headers: {
    'x-tenant-id'?: string;
  };
  auth?: AuthenticatedContext;
  tenant?: TenantContext;
}

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request =
      context.switchToHttp().getRequest<TenantRequest>();

    const tenantId = request.headers['x-tenant-id'];

    if (!tenantId) {
      throw new BadRequestException(
        'Business context is required.',
      );
    }

    if (!request.auth) {
      throw new ForbiddenException(
        'Authenticated user context is missing.',
      );
    }

    const membership = request.auth.memberships.find(
      (item) => item.tenantId === tenantId,
    );

    if (!membership) {
      throw new ForbiddenException(
        'You do not have access to this business.',
      );
    }

    request.tenant = {
      id: membership.tenantId,
      name: membership.tenantName,
      slug: membership.tenantSlug,
      membershipId: membership.id,
    };

    return true;
  }
}
