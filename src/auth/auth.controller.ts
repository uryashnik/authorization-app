import { Controller, Post, Body, UseGuards, Req, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { Response } from 'express';
import { CreateAuthDto } from './dto/create-auth.dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { AuthRequest } from '../common/types/auth-request.interface';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({
    summary: 'Login user by email & password',
  })
  @UseGuards(LocalAuthGuard)
  login(
    @Body() createAuthDto: CreateAuthDto,
    @Req() req: AuthRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = this.authService.login(req.user.id);
    res.cookie('accessToken', tokens.accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      // maxAge: 15 * 60 * 1000,
    });
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      // maxAge: 15 * 60 * 1000,
    });

    return {
      message: 'logged in',
    };

  }

  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  refresh(@Req() req: AuthRequest, @Res({ passthrough: true }) res: Response,) {
    const tokens = this.authService.login(req.user.id);
    res.cookie('accessToken', tokens.accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      // maxAge: 15 * 60 * 1000,
    });
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      // maxAge: 15 * 60 * 1000,
    });

    return {
      message: 'tokens updated',
    };
  }

  @Post()
  logout() {
    return {};
  }

  @Post('hash')
  hash(@Body() hashDto: { password: string }) {
    return this.authService.createHash(hashDto.password);
  }
}
