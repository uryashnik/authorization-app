import { Controller, Post, Body, UseGuards, Req, Res, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { Response } from 'express';
import { CreateAuthDto } from './dto/create-auth.dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { AuthRequest } from '../common/types/auth-request.interface';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { JwtPayload } from '../common/types/jwt-payload.interface';
import { Request } from 'express';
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
    return this.authService.login(req.user.id, res);
  }

  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  refresh(
    @Req() req: Request & { user: JwtPayload },
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.refresh(
      req.user.sub,
      req.user.sid,
      res,
      req.cookies?.refreshToken,
    );
  }

  @Post()
  logout(@Req() req: Request & { user: JwtPayload }) {
    return {};
  }

  // @Get('profile')
  // profile() {
  //   return this.authService.createHash(hashDto.password);
  // }

  @Post('hash')
  hash(@Body() hashDto: { password: string }) {
    return this.authService.createHash(hashDto.password);
  }
}
