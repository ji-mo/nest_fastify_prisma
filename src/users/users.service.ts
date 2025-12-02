import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateUserDto } from './users.dto';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';
import { ICreateUserResponse } from '@/type/users';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async createUser(dto: CreateUserDto): Promise<ICreateUserResponse> {
    // 生成 userId (32位，去掉 uuid 的横杠)
    const userId = uuidv4().replace(/-/g, '');
    // 密码加密
    const saltOrRounds = 8; // 加密级别
    const hashedPassword = await bcrypt.hash(dto.password, saltOrRounds);

    return this.prisma.users.create({
      data: {
        ...dto,
        userId: userId,
        password: hashedPassword, // 存入哈希值
      },
      // 不要把 password 字段返回
      select: {
        id: true,
        userId: true,
        userName: true,
        email: true,
        phone: true,
        createTime: true,
        // password: false, // 默认不写就是 false
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.users.findUnique({
      where: { email },
    });
  }
}
