import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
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
import { Redis } from 'ioredis';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly jwtService: JwtService,
    private readonly cookieService: CookieService,
    private readonly configService: ConfigService,
    @Inject('REDIS_CLIENT') readonly redisClient: Redis,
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

  private createTokens(
    userId: string,
    sessionId?: string,
  ): {
    accessToken: string;
    refreshToken: string;
  } {
    const sid = sessionId ? sessionId : randomUUID();
    const accessToken = this.jwtService.sign(
      { sub: userId, sid  },
      {
        expiresIn: `${this.configService.getOrThrow('JWT_ACCESS_EXPIRE_MINUTE')}m`,
      },
    );
    const refreshToken = this.jwtService.sign(
      { sub: userId, sid },
      {
        expiresIn: `${this.configService.getOrThrow('JWT_REFRESH_EXPIRE_MINUTE')}m`,
      },
    );

    return { accessToken, refreshToken };
  }

  public async login(userId: string, res: Response) {
    const session = randomUUID();
    const tokens = this.createTokens(userId, session);
    this.cookieService.setCookie('accessToken', tokens.accessToken, res, {
      maxAge:
        this.configService.getOrThrow('JWT_ACCESS_EXPIRE_MINUTE') * 60 * 1000,
    });
    this.cookieService.setCookie('refreshToken', tokens.refreshToken, res, {
      maxAge:
        this.configService.getOrThrow('JWT_REFRESH_EXPIRE_MINUTE') * 60 * 1000,
    });
    await this.redisClient.set(
      `sess:${session}`,
      JSON.stringify({ userId, refreshToken: tokens.refreshToken }),
      'EX',
      this.configService.getOrThrow('JWT_REFRESH_EXPIRE_MINUTE') * 60 * 1000,
    );
    return tokens;
  }

  public async refresh(
    userId: string,
    sessionId: string,
    res: Response,
    token?: string,
  ) {
    const data = (await this.redisClient.get(`sess:${sessionId}`)) as string;
    const session = JSON.parse(data) as {
      userId: string;
      refreshToken: string;
    };
    if (!session || session.userId !== userId) {
      throw new UnauthorizedException('Invalid session');
    }

    if (token !== session.refreshToken) {
      await this.redisClient.del(`sess:${sessionId}`);
      throw new UnauthorizedException('Token reuse detected');
    }

    const tokens = this.createTokens(userId, sessionId);
    this.cookieService.setCookie('accessToken', tokens.accessToken, res, {
      maxAge:
        this.configService.getOrThrow('JWT_ACCESS_EXPIRE_MINUTE') * 60 * 1000,
    });
    this.cookieService.setCookie('refreshToken', tokens.refreshToken, res, {
      maxAge:
        this.configService.getOrThrow('JWT_REFRESH_EXPIRE_MINUTE') * 60 * 1000,
    });

    await this.redisClient.set(
      `sess:${sessionId}`,
      JSON.stringify({ ...session, refreshToken: tokens.refreshToken }),
      'EX',
      this.configService.getOrThrow('JWT_REFRESH_EXPIRE_MINUTE') * 60 * 1000,
    );
    return tokens;
  }

  async createHash(password: string): Promise<string> {
    return await bcrypt.hash('12345qwert', 10);
  }
}
