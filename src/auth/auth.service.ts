import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './auth.dto';
import { ILoginResponse } from '@/type/auth';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(dto: LoginDto): Promise<ILoginResponse> {
    const user = await this.usersService.findByEmail(dto.email);

    // 用户不存在，抛出 401
    if (!user) {
      throw new UnauthorizedException('账号或密码错误');
    }
    // 比对密码
    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('账号或密码错误');
    }

    // 生成 JWT Payload (载荷)
    // 这里放入你想在 Token 里存的信息，通常是 userId 和 role
    const payload = {
      sub: user.userId, // 标准字段 sub 代表 subject (用户ID)
      email: user.email,
    };

    // 5. 签发 Token
    return {
      access_token: await this.jwtService.signAsync(payload),
      // 可以顺便返回用户信息给前端展示
      user: {
        id: user.id,
        userId: user.userId,
        userName: user.userName,
        email: user.email,
      },
    };
  }
}
