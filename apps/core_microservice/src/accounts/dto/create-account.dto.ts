import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsOptional,
  IsEnum,
} from 'class-validator';

import { AuthProvider } from '../accounts.constants.js';

export class CreateAccountDto {
  @IsEmail()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim())
  email: string;

  @IsString()
  @IsOptional()
  passwordHash?: string;

  @IsEnum(AuthProvider)
  @IsOptional()
  provider?: AuthProvider;

  @IsString()
  @IsOptional()
  providerId?: string;

  @IsString()
  @IsNotEmpty()
  username: string;
}
