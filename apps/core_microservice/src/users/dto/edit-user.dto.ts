import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsObject,
  ValidateNested,
  Length,
  IsBoolean,
} from 'class-validator';

export class EditProfileDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsNotEmpty()
  lastName?: string;

  @IsBoolean()
  isPrivate?: boolean;

  @IsString()
  @Length(0, 300)
  bio?: string;

  @IsString()
  avatar?: string;
}

export class EditUserDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  username: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => EditProfileDto)
  profile?: EditProfileDto;
}
