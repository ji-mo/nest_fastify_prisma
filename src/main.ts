import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { ExceptionsFilter } from './common/exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      logger: {
        level: 'info', // 基础日志
        transport: {
          target: 'pino-pretty', // 开发环境美化
          options: { colorize: true },
        },
        // 仅在本地开发环境使用 pino-pretty，生产环境使用 JSON 以获得最佳性能
        // transport: process.env.NODE_ENV === 'development' ? {
        //   target: 'pino-pretty',
        //   options: {
        //     translateTime: 'HH:MM:ss Z', // 格式化时间
        //     colorize: true,             // 颜色输出
        //     singleLine: true,           // 单行显示
        //     ignore: 'pid,hostname',     // 隐藏不必要的信息
        //   },
        // } : undefined,
      },
    }),
  );
  // 设置全局 API 前缀
  app.setGlobalPrefix('api');
  // 注册全局过滤器
  app.useGlobalFilters(new ExceptionsFilter());
  // 开启 Shutdown Hooks，确保 Prisma 能优雅断开连接
  app.enableShutdownHooks();
  // 启用跨域资源共享CORS
  app.enableCors();

  await app.listen(process.env.SERVER_PORT ?? 3000, '0.0.0.0');
}

bootstrap();
