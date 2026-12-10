
import {
  Controller,
  Get,
  Module,
} from '@nestjs/common';

import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './database/prisma.module';
import { PrismaService } from './database/prisma.service';
import { AuthModule } from './auth/auth.module';
import { BusinessModule } from './business/business.module';
import { BranchesModule } from './branches/branches.module';
import { EmployeesModule } from './employees/employees.module';

@Controller('health')
class HealthController {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  async check() {
    await this.prisma.$queryRaw`SELECT 1`;

    return {
      service: 'trackserve-api',
      status: 'ok',
      database: 'connected',
      version: '0.1.0',
    };
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../packages/database/.env'],
    }),
    PrismaModule,
    AuthModule,
    BusinessModule,
    BranchesModule,
    EmployeesModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
