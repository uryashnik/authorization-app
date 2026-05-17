import { UserEntity } from '../entities/user.entity';

export interface JwtPayload {
  sid: string;
  sub: UserEntity['id'];
}