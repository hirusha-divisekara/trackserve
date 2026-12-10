
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { IsBoolean } from 'class-validator';

import { AuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../auth/tenant.guard';
import type { TenantContext } from '../auth/tenant-context';

import { BranchesService } from './branches.service';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';

class UpdateBranchStatusDto {
  @IsBoolean()
  isActive!: boolean;
}

interface TenantRequest {
  tenant: TenantContext;
}

@Controller('branches')
@UseGuards(AuthGuard, TenantGuard)
export class BranchesController {
  constructor(
    private readonly branchesService: BranchesService,
  ) {}

  @Post()
  create(
    @Req() request: TenantRequest,
    @Body() dto: CreateBranchDto,
  ) {
    return this.branchesService.create(
      request.tenant,
      dto,
    );
  }

  @Get()
  findAll(@Req() request: TenantRequest) {
    return this.branchesService.findAll(
      request.tenant,
    );
  }

  @Get(':id')
  findOne(
    @Req() request: TenantRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.branchesService.findOne(
      request.tenant,
      id,
    );
  }

  @Patch(':id')
  update(
    @Req() request: TenantRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBranchDto,
  ) {
    return this.branchesService.update(
      request.tenant,
      id,
      dto,
    );
  }

  @Patch(':id/status')
  updateStatus(
    @Req() request: TenantRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBranchStatusDto,
  ) {
    return this.branchesService.updateStatus(
      request.tenant,
      id,
      dto.isActive,
    );
  }
}
