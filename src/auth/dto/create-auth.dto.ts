import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateAuthDto {
  @ApiProperty({
    type: 'string',
    example: 'uryashnik@gmail.com',
    description: 'Email address',
  })
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: '12345qwert' })
  @IsNotEmpty()
  password: string;
}
