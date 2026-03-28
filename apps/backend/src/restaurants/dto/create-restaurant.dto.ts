import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreateRestaurantDto {
  @IsString({ message: '名稱必須為字串' })
  @MinLength(2, { message: '名稱至少需要 2 個字元' })
  name: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  address?: string;
}
