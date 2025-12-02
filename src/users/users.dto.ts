import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';

export class CreateUserDto {
  @IsEmail({}, { message: '邮箱格式不正确' })
  @IsNotEmpty({ message: '邮箱不能为空' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: '用户名不能为空' })
  @Length(2, 50, { message: '用户名长度需在 2-50 字符之间' })
  userName: string;

  @IsString()
  @IsNotEmpty({ message: '密码不能为空' })
  // 需求：密码长度 6-20 位
  @Length(6, 20, { message: '密码长度需在 6-20 字符之间' })
  password: string;

  @IsOptional()
  @IsString()
  // 需求：验证手机号格式 (中国大陆手机号正则)
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  phone?: string;
}
