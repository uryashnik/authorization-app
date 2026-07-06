import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({
    type: 'string',
    example: 'uryashnik@gmail.com',
    description: 'Email address',
  })
  email: string;

  @MinLength(5)
  @IsNotEmpty()
  @ApiProperty({
    type: 'string',
    example: '12345',
    description: 'User password',
  })
  password: string;

  @IsNotEmpty()
  @ApiProperty({
    type: 'string',
    example: 'Vitalii',
    description: 'User name',
  })
  firstName: string;

  @IsNotEmpty()
  @ApiProperty({
    type: 'string',
    example: 'Uriashnyk',
    description: 'User last name',
  })
  lastName: string;
}
