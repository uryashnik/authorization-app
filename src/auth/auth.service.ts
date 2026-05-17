import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from '../common/entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { CookieService } from './cookie.service';
import { Response } from 'express';
import { randomUUID } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly jwtService: JwtService,
    private readonly cookieService: CookieService,
    private readonly configService: ConfigService,
  ) {}

  public async validateUser(email: string, password: string) {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      return null;
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
      return user;
    }

    return null;
  }

  private createTokens(userId: string, sessionId?: string): {
    accessToken: string;
    refreshToken: string;
  } {
    const session = sessionId ? sessionId : randomUUID();
    const accessToken = this.jwtService.sign(
      { sub: userId, session },
      {
        expiresIn: `${this.configService.getOrThrow('JWT_ACCESS_EXPIRE_MINUTE')}m`,
      },
    );
    const refreshToken = this.jwtService.sign(
      { sub: userId, session },
      {
        expiresIn: `${this.configService.getOrThrow('JWT_REFRESH_EXPIRE_MINUTE')}m`,
      },
    );

    return { accessToken, refreshToken };
  }

  public login(userId: string, res: Response) {
    const tokens = this.createTokens(userId);
    this.cookieService.setCookie('accessToken', tokens.accessToken, res, {
      maxAge: this.configService.getOrThrow('JWT_ACCESS_EXPIRE_MINUTE') * 60 * 1000,
    });
    this.cookieService.setCookie('refreshToken', tokens.refreshToken, res, {
      maxAge: this.configService.getOrThrow('JWT_REFRESH_EXPIRE_MINUTE') * 60 * 1000,
    });
    return tokens;
  }

  public refresh(userId: string, sessionId: string, token: string, res: Response) {
    const session = getSession(sessionId);

    if (!session || session.userId !== userId) {
      return new UnauthorizedException('Invalid session');
    }

    if (hash(token) !== session.refreshTokenHash) {
      // 🚨. reuse detected
      await redis.del(`session:${sid}`);
      throw new UnauthorizedException('Token reuse detected');
    }

    const tokens = this.createTokens(userId, sessionId);
    this.cookieService.setCookie('accessToken', tokens.accessToken, res, {
      maxAge: this.configService.getOrThrow('JWT_ACCESS_EXPIRE_MINUTE') * 60 * 1000,
    });
    this.cookieService.setCookie('refreshToken', tokens.refreshToken, res, {
      maxAge: this.configService.getOrThrow('JWT_REFRESH_EXPIRE_MINUTE') * 60 * 1000,
    });

    setSession(sessionId, {...session, refreshToken: tokens.refreshToken });

    return tokens;
  }

  async createHash(password: string): Promise<string> {
    return await bcrypt.hash('12345qwert', 10);
  }
}
