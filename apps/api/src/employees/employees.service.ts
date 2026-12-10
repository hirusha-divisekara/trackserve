
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { randomBytes, createHash } from 'crypto';

import { PrismaService } from '../database/prisma.service';
import { TenantContext } from '../auth/tenant-context';
import { CreateInvitationDto } from './dto/create-invitation.dto';

@Injectable()
export class EmployeesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async createInvitation(
    tenant: TenantContext,
    userId: string,
    dto: CreateInvitationDto,
  ) {
    const business = await this.prisma.tenant.findUnique({
      where: { id: tenant.id },
      select: {
        id: true,
        ownerUserId: true,
      },
    });

    if (!business) {
      throw new NotFoundException('Business not found.');
    }

    if (business.ownerUserId !== userId) {
      throw new ForbiddenException(
        'Only the business owner can invite employees.',
      );
    }

    const email = dto.email.trim().toLowerCase();

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      const existingMembership =
        await this.prisma.tenantMembership.findUnique({
          where: {
            tenantId_userId: {
              tenantId: tenant.id,
              userId: existingUser.id,
            },
          },
        });

      if (existingMembership?.status === 'ACTIVE') {
        throw new ForbiddenException(
          'This user is already a member of the business.',
        );
      }
    }

    const rawToken = randomBytes(32).toString('hex');

    const tokenHash = createHash('sha256')
      .update(rawToken)
      .digest('hex');

    const now = new Date();

    const expiresAt = new Date(
      now.getTime() + 48 * 60 * 60 * 1000,
    );

    const invitation = await this.prisma.$transaction(
      async (tx) => {
        await tx.tenantInvitation.updateMany({
          where: {
            tenantId: tenant.id,
            email,
            acceptedAt: null,
            revokedAt: null,
            expiresAt: { gt: now },
          },
          data: {
            revokedAt: now,
          },
        });

        return tx.tenantInvitation.create({
          data: {
            tenantId: tenant.id,
            email,
            tokenHash,
            invitedByUserId: userId,
            expiresAt,
          },
          select: {
            id: true,
            email: true,
            expiresAt: true,
            createdAt: true,
          },
        });
      },
    );

    return {
      message: 'Invitation created successfully.',
      invitation,
      developmentOnly: {
        token: rawToken,
        note: 'This token is for local development. Do not expose it in production responses.',
      },
    };
  }

  async getInvitations(
    tenant: TenantContext,
    userId: string,
  ) {
    const business = await this.prisma.tenant.findUnique({
      where: { id: tenant.id },
      select: {
        ownerUserId: true,
      },
    });

    if (!business) {
      throw new NotFoundException('Business not found.');
    }

    if (business.ownerUserId !== userId) {
      throw new ForbiddenException(
        'Only the business owner can view invitations.',
      );
    }

    const invitations =
      await this.prisma.tenantInvitation.findMany({
        where: {
          tenantId: tenant.id,
        },
        orderBy: {
          createdAt: 'desc',
        },
        select: {
          id: true,
          email: true,
          createdAt: true,
          expiresAt: true,
          acceptedAt: true,
          revokedAt: true,
        },
      });

    const now = new Date();

    return {
      total: invitations.length,
      invitations: invitations.map((invitation) => ({
        ...invitation,
        status: invitation.acceptedAt
          ? 'ACCEPTED'
          : invitation.revokedAt
            ? 'REVOKED'
            : invitation.expiresAt <= now
              ? 'EXPIRED'
              : 'PENDING',
      })),
    };
  }

  async revokeInvitation(
    tenant: TenantContext,
    userId: string,
    invitationId: string,
  ) {
    const business = await this.prisma.tenant.findUnique({
      where: { id: tenant.id },
      select: { ownerUserId: true },
    });

    if (!business) {
      throw new NotFoundException('Business not found.');
    }

    if (business.ownerUserId !== userId) {
      throw new ForbiddenException(
        'Only the business owner can revoke invitations.',
      );
    }

    const invitation =
      await this.prisma.tenantInvitation.findFirst({
        where: {
          id: invitationId,
          tenantId: tenant.id,
        },
      });

    if (!invitation) {
      throw new NotFoundException('Invitation not found.');
    }

    if (invitation.acceptedAt) {
      throw new ForbiddenException(
        'An accepted invitation cannot be revoked.',
      );
    }

    if (invitation.revokedAt) {
      throw new ForbiddenException(
        'This invitation has already been revoked.',
      );
    }

    if (invitation.expiresAt <= new Date()) {
      throw new ForbiddenException(
        'This invitation has expired.',
      );
    }

    await this.prisma.tenantInvitation.update({
      where: { id: invitation.id },
      data: { revokedAt: new Date() },
    });

    return {
      message: 'Invitation revoked successfully.',
      invitationId: invitation.id,
    };
  }
}
