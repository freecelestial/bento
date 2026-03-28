import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateMenuItemDto {
  @IsString({ message: '名稱必須為字串' })
  @MinLength(2, { message: '名稱至少需要 2 個字元' })
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsInt({ message: '價格必須為整數' })
  @Min(0, { message: '價格不得為負數' })
  price: number;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}
