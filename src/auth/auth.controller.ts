import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { LocalAuthGuard } from './guards/local-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({
    summary: 'Login user by email & password',
  })
  @UseGuards(LocalAuthGuard)
  login(@Body() createAuthDto: CreateAuthDto) {
    console.log('success');
    // return this.authService.create(createAuthDto);
    return {};
  }

  @ApiBearerAuth()
  @Post()
  refresh() {
    return {};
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
