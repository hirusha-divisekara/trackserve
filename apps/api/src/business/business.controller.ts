import {
  Body,
  Controller,
  Get,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';

import { AuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../auth/tenant.guard';
import { TenantContext } from '../auth/tenant-context';

import { BusinessService } from './business.service';
import { UpdateBusinessDto } from './dto/update-business.dto';

interface TenantRequest {
  tenant: TenantContext;
}

@Controller('business')
@UseGuards(AuthGuard, TenantGuard)
export class BusinessController {
  constructor(
    private readonly businessService: BusinessService,
  ) {}

  @Get()
  getBusiness(@Req() request: TenantRequest) {
    return this.businessService.getBusiness(
      request.tenant,
    );
  }

  @Patch()
  updateBusiness(
    @Req() request: TenantRequest,
    @Body() dto: UpdateBusinessDto,
  ) {
    return this.businessService.updateBusiness(
      request.tenant,
      dto,
    );
  }
}