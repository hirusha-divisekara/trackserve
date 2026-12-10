import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { EmployeesService } from './employees.service';
import { CreateInvitationDto } from './dto/create-invitation.dto';

import { AuthGuard, AuthenticatedContext } from '../auth/auth.guard';
import { TenantGuard } from '../auth/tenant.guard';
import { TenantContext } from '../auth/tenant-context';

interface EmployeeRequest {
  auth: AuthenticatedContext;
  tenant: TenantContext;
}

@Controller('employees')
@UseGuards(AuthGuard, TenantGuard)
export class EmployeesController {
  constructor(
    private readonly employeesService: EmployeesService,
  ) {}

  @Post('invitations')
  createInvitation(
    @Req() request: EmployeeRequest,
    @Body() dto: CreateInvitationDto,
  ) {
    return this.employeesService.createInvitation(
      request.tenant,
      request.auth.userId,
      dto,
    );
  }
  @Get('invitations')
getInvitations(
  @Req() request: EmployeeRequest,
) {
  return this.employeesService.getInvitations(
    request.tenant,
    request.auth.userId,
  );
}
}