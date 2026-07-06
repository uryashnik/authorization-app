import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CookieOptions, Response } from 'express';
import { Environment } from '../common/enums/environment.enum';

@Injectable()
export class CookieService {
  private readonly options: CookieOptions;

  constructor(private readonly configService: ConfigService) {
    const isProd = process.env.NODE_ENV === Environment.Production;
    console.log('isProd: ', isProd);
    this.options = {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      // path: '/',
    };
  }

  public setCookie(
    key: string,
    value: string,
    res: Response,
    options?: CookieOptions,
  ) {
    res.cookie(key, value, { ...this.options, ...options });
  }

  public setAccessToken(token: string, res: Response): void {
    this.setCookie('accessToken', token, res, {
      maxAge:
        this.configService.getOrThrow('JWT_ACCESS_EXPIRE_MINUTE') * 60 * 1000,
    });
  }

  public setRefreshToken(token: string, res: Response): void {
    this.setCookie('refreshToken', token, res, {
      maxAge:
        this.configService.getOrThrow('JWT_REFRESH_EXPIRE_MINUTE') * 60 * 1000,
    });
  }

  public clearCookie(key: string, res: Response) {
    res.clearCookie(key);
  }
}
