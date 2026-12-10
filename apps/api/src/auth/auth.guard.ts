import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { createHash } from 'crypto';
import { PrismaService } from '../database/prisma.service';

export interface AuthenticatedContext {
  userId: string;
  sessionId: string;
  name: string;
  email: string;
  memberships: {
    id: string;
    tenantId: string;
    tenantName: string;
    tenantSlug: string;
  }[];
}

interface AuthenticatedRequest {
  headers: {
    authorization?: string;
  };
  auth?: AuthenticatedContext;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
    const request =
      context.switchToHttp().getRequest<AuthenticatedRequest>();

    const authorization = request.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Authentication required.',
      );
    }

    const sessionToken = authorization.slice(7).trim();

    if (!/^[a-f0-9]{64}$/i.test(sessionToken)) {
      throw new UnauthorizedException(
        'Invalid session token.',
      );
    }

    const tokenHash = createHash('sha256')
      .update(sessionToken)
      .digest('hex');

    const session =
      await this.prisma.authSession.findUnique({
        where: {
          tokenHash,
        },
        include: {
          user: {
            include: {
              memberships: {
                where: {
                  status: 'ACTIVE',
                },
                include: {
                  tenant: {
                    select: {
                      id: true,
                      name: true,
                      slug: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

    if (
      !session ||
      session.revokedAt !== null ||
      session.expiresAt <= new Date() ||
      !session.user.isActive
    ) {
      throw new UnauthorizedException(
        'Session is invalid or expired.',
      );
    }

    await this.prisma.authSession.update({
      where: {
        id: session.id,
      },
      data: {
        lastUsedAt: new Date(),
      },
    });

    request.auth = {
      userId: session.user.id,
      sessionId: session.id,
      name: session.user.name,
      email: session.user.email,
      memberships: session.user.memberships.map(
        (membership) => ({
          id: membership.id,
          tenantId: membership.tenant.id,
          tenantName: membership.tenant.name,
          tenantSlug: membership.tenant.slug,
        }),
      ),
    };

    return true;
  }
}