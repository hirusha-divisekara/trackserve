import { Module } from '@nestjs/common';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';
import { TenantGuard } from './tenant.guard';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthGuard,
    TenantGuard,
  ],
  exports: [
    AuthGuard,
    TenantGuard,
  ],
})
export class AuthModule {}