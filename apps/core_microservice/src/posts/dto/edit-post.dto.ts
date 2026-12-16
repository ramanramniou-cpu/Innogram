import { IsString, IsNotEmpty, IsOptional, IsArray } from 'class-validator';

export class EditPostDto {
  @IsString()
  @IsNotEmpty()
  content: string;

  @IsArray()
  @IsOptional()
  mediaFilesToDelete?: string[];
}
