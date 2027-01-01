
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  Matches,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    description: 'User email address',
    example: 'developer@example.com',
    maxLength: 255,
  })
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(255)
  email!: string;

  @ApiProperty({
    description: 'Unique username. Only letters, numbers and underscores are allowed.',
    example: 'developer_01',
    minLength: 3,
    maxLength: 30,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(30)
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'Username can contain only letters, numbers and underscores',
  })
  username!: string;

  @ApiProperty({
    description: 'Full name of the user',
    example: 'John Developer',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @ApiProperty({
    description: 'Account password. Minimum 12 characters.',
    example: 'StrongPassword123!',
    minLength: 12,
    maxLength: 128,
    format: 'password',
  })
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;
}
