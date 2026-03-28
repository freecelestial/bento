import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '@prisma/client';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString({ message: '姓名必須為字串' })
  @MinLength(2, { message: '姓名至少需要 2 個字元' })
  name: string;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
