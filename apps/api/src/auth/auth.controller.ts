import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';
import { AuthenticatedContext } from './auth.guard';

import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  me(
    @Req()
    request: {
      auth: AuthenticatedContext;
    },
  ) {
    return {
      user: {
        id: request.auth.userId,
        name: request.auth.name,
        email: request.auth.email,
      },
      memberships: request.auth.memberships,
    };
  }
    @Post('logout')
  @UseGuards(AuthGuard)
  logout(
    @Req()
    request: {
      auth: AuthenticatedContext;
    },
  ) {
    return this.authService.logout(
      request.auth.sessionId,
    );
  }
}