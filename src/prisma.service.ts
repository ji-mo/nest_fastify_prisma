import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '@prisma/client';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  // 可选：在这里配置Prisma Client，例如日志级别
  constructor() {
    const adapter = new PrismaMariaDb({
      host: process.env.DATABASE_HOST,
      user: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      port: Number(process.env.DATABASE_PORT) || 3307,
      connectionLimit: 5,
    });
    super({
      adapter,
      log: ['warn', 'error'], // 生产环境建议只开启 warn 和 error
    });
  }

  async onModuleInit() {
    // 初始化模块时连接数据库
    await this.$connect();
  }

  async onModuleDestroy() {
    // 销毁模块时断开连接
    await this.$disconnect();
  }
}
