import {
  ConflictException,
  Injectable,
} from '@nestjs/common';

import { randomBytes, createHash } from 'crypto';
import { hash } from 'bcryptjs';

import { PrismaService } from '../database/prisma.service';
import { RegisterDto } from './dto/register.dto';
import {
  UnauthorizedException,
} from '@nestjs/common';

import { compare } from 'bcryptjs';

import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const name = dto.name.trim();
    const businessName = dto.businessName.trim();

    const passwordHash = await hash(dto.password, 12);

    const sessionToken = randomBytes(32).toString('hex');

    const tokenHash = createHash('sha256')
      .update(sessionToken)
      .digest('hex');

    const slugBase = businessName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'business';

    const tenantSlug =
      `${slugBase}-${randomBytes(4).toString('hex')}`;

    try {
      const result = await this.prisma.$transaction(
        async (tx) => {
          const user = await tx.user.create({
            data: {
              name,
              email,
              passwordHash,
            },
            select: {
              id: true,
              name: true,
              email: true,
              createdAt: true,
            },
          });

          const tenant = await tx.tenant.create({
            data: {
              name: businessName,
              slug: tenantSlug,
              ownerUserId: user.id,
            },
            select: {
              id: true,
              name: true,
              slug: true,
            },
          });

          const membership =
            await tx.tenantMembership.create({
              data: {
                tenantId: tenant.id,
                userId: user.id,
                status: 'ACTIVE',
              },
              select: {
                id: true,
                status: true,
              },
            });

          await tx.authSession.create({
            data: {
              userId: user.id,
              tokenHash,
              expiresAt: new Date(
                Date.now() + 30 * 24 * 60 * 60 * 1000,
              ),
            },
          });

          return {
            user,
            tenant,
            membership,
          };
        },
      );

      return {
        message: 'Business account created successfully.',
        sessionToken,
        expiresIn: 30 * 24 * 60 * 60,
        ...result,
      };
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'An account with this email already exists.',
        );
      }

      throw error;
    }
  }
  async login(dto: LoginDto) {
  const email = dto.email.trim().toLowerCase();

  const user = await this.prisma.user.findUnique({
    where: { email },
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
  });

  if (!user || !user.isActive) {
    throw new UnauthorizedException(
      'Invalid email or password.',
    );
  }

  const passwordMatches = await compare(
    dto.password,
    user.passwordHash,
  );

  if (!passwordMatches) {
    throw new UnauthorizedException(
      'Invalid email or password.',
    );
  }

  const sessionToken = randomBytes(32).toString('hex');

  const tokenHash = createHash('sha256')
    .update(sessionToken)
    .digest('hex');

  const expiresAt = new Date(
    Date.now() + 30 * 24 * 60 * 60 * 1000,
  );

  await this.prisma.authSession.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  return {
    message: 'Login successful.',
    sessionToken,
    expiresIn: 30 * 24 * 60 * 60,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    memberships: user.memberships.map((membership) => ({
      id: membership.id,
      status: membership.status,
      tenant: membership.tenant,
    })),
  };
}
  async logout(sessionId: string) {
    await this.prisma.authSession.updateMany({
      where: {
        id: sessionId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    return {
      message: 'Logout successful.',
    };
  }
}