import { Injectable } from '@nestjs/common';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from '../common/entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly jwtService: JwtService,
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

  public login(id: string): { accessToken: string; refreshToken: string } {
    const accessToken = this.jwtService.sign(
      { sub: id },
      {
        expiresIn: '60s',
      },
    );
    const refreshToken = this.jwtService.sign({ sub: id }, { expiresIn: '1d' });

    return { accessToken, refreshToken };
  }

  async createHash(password: string): Promise<string> {
    return await bcrypt.hash('12345qwert', 10);
  }
}
