import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../database/prisma.service';
import { TenantContext } from '../auth/tenant-context';

import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';

@Injectable()
export class BranchesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(
    tenant: TenantContext,
    dto: CreateBranchDto,
  ) {
    try {
      return await this.prisma.branch.create({
        data: {
          tenantId: tenant.id,
          name: dto.name.trim(),
          code: dto.code?.trim() || null,
          phone: dto.phone?.trim() || null,
          address: dto.address?.trim() || null,
        },
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'A branch with this name or code already exists.',
        );
      }

      throw error;
    }
  }

  async findAll(tenant: TenantContext) {
    return this.prisma.branch.findMany({
      where: {
        tenantId: tenant.id,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  async findOne(
    tenant: TenantContext,
    branchId: string,
  ) {
    const branch = await this.prisma.branch.findFirst({
      where: {
        id: branchId,
        tenantId: tenant.id,
      },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found.');
    }

    return branch;
  }

  async update(
    tenant: TenantContext,
    branchId: string,
    dto: UpdateBranchDto,
  ) {
    const existing = await this.prisma.branch.findFirst({
      where: {
        id: branchId,
        tenantId: tenant.id,
      },
      select: {
        id: true,
      },
    });

    if (!existing) {
      throw new NotFoundException('Branch not found.');
    }

    const data = {
      ...(dto.name !== undefined && {
        name: dto.name.trim(),
      }),
      ...(dto.code !== undefined && {
        code: dto.code.trim() || null,
      }),
      ...(dto.phone !== undefined && {
        phone: dto.phone.trim() || null,
      }),
      ...(dto.address !== undefined && {
        address: dto.address.trim() || null,
      }),
    };

    try {
      return await this.prisma.branch.update({
        where: {
          id: existing.id,
        },
        data,
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'A branch with this name or code already exists.',
        );
      }

      throw error;
    }
  }

  async updateStatus(
    tenant: TenantContext,
    branchId: string,
    isActive: boolean,
  ) {
    const result = await this.prisma.branch.updateMany({
      where: {
        id: branchId,
        tenantId: tenant.id,
      },
      data: {
        isActive,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('Branch not found.');
    }

    return this.findOne(tenant, branchId);
  }
}