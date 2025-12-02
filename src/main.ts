import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { ExceptionsFilter } from './common/exceptions.filter';
import { TransformInterceptor } from './common/transform.interceptor';
import { ValidationPipe } from '@nestjs/common';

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
  // 配置全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // 自动剔除 DTO 中未定义的属性 (安全)
      transform: true, // 自动类型转换 (例如将 url 参数的 string 转 number)
      // 关键配置：停止在第一个错误
      // 如果一个字段有多个错误(如既为空又长度不对)，设为 true 只报第一个，前端展示更友好
      stopAtFirstError: true,
      // 禁用详细的错误对象，只返回 message 数组
      disableErrorMessages: false,
    }),
  );
  // 注册全局拦截器(处理成功);
  app.useGlobalInterceptors(new TransformInterceptor());
  // 注册全局过滤器(处理失败)
  app.useGlobalFilters(new ExceptionsFilter());
  // 开启 Shutdown Hooks，确保 Prisma 能优雅断开连接
  app.enableShutdownHooks();
  // 启用跨域资源共享CORS
  app.enableCors();

  await app.listen(process.env.SERVER_PORT ?? 3000, '0.0.0.0');
}

bootstrap();
