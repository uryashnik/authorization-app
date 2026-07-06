import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Res,
  Get,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import type { Response } from 'express';
import { CreateAuthDto } from './dto/create-auth.dto';
import { ApiOperation } from '@nestjs/swagger';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { AuthRequest } from '../common/types/auth-request.interface';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { JwtPayload } from '../common/types/jwt-payload.interface';
import { Request } from 'express';
import { JwtAccessGuard } from './guards/jwt-access.guard';
import { UserEntity } from '../common/entities/user.entity';
import { CreateUserDto } from '../user/dto/create-user.dto';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() data: CreateUserDto) {
    return this.authService.register(data);
  }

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

  @ApiOperation({
    summary: 'Logout user',
  })
  @UseGuards(JwtAccessGuard)
  @Post('logout')
  logout(@Req() req: Request & { user: JwtPayload & {sid: string} }, @Res({ passthrough: true }) res: Response) {
    return this.authService.logout(req.user.sid, res);
  }

  @UseGuards(JwtAccessGuard)
  @Get('profile')
  profile(@Req() req: Request & { user: UserEntity }) {
    const { password, ...userData } = req.user;
    return userData;
  }
}
