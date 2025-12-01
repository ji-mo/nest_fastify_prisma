import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class AppService {
  // 注入 Prisma
  constructor(private readonly prisma: PrismaService) {}

  checkHealth() {
    return {
      status: 'ok',
      code: 200,
      data: null,
      message: `success`,
      timestamp: new Date().toISOString(),
    };
  }

  async ping() {
    const start = Date.now();
    // 执行最轻量的 SQL 查询
    // MariaDB/MySQL 使用 SELECT 1
    // PostgreSQL 也是 SELECT 1
    // Oracle 使用 SELECT 1 FROM DUAL
    await this.prisma.$queryRaw(Prisma.sql`SELECT 1`);
    return {
      status: 'ok',
      code: 200,
      data: `${Date.now() - start} ms`,
      message: `success`,
      timestamp: new Date().toISOString(),
    };
  }
}
