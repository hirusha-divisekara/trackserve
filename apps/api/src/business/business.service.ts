import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../database/prisma.service';
import { TenantContext } from '../auth/tenant-context';
import { UpdateBusinessDto } from './dto/update-business.dto';

@Injectable()
export class BusinessService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async getBusiness(tenant: TenantContext) {
    const business = await this.prisma.tenant.findUnique({
      where: {
        id: tenant.id,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!business) {
      throw new NotFoundException('Business not found.');
    }

    return business;
  }

  async updateBusiness(
    tenant: TenantContext,
    dto: UpdateBusinessDto,
  ) {
    const business = await this.prisma.tenant.updateMany({
      where: {
        id: tenant.id,
      },
      data: {
        name: dto.name.trim(),
      },
    });

    if (business.count === 0) {
      throw new NotFoundException('Business not found.');
    }

    return this.getBusiness(tenant);
  }
}