import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CookieOptions, Response } from 'express';
import { Environment } from '../common/enums/environment.enum';

@Injectable()
export class CookieService {
  private readonly options: CookieOptions;

  constructor(private readonly configService: ConfigService) {
    const isProd = process.env.NODE_ENV === Environment.Production;
    this.options = {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'strict' : 'none',
      path: '/',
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

  public clearCookie(key: string, res: Response) {
    res.clearCookie(key);
  }
}
