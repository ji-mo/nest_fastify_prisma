import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

// 保持全局模块配置
@Global() // 标记为全局模块
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
