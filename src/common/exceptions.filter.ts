import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { FastifyReply } from 'fastify'; // 导入 Fastify 类型
import { Prisma } from '@prisma/client';
import { IHttpResponse } from '@/type/common/response';

interface HttpExceptionResponse {
  message: string | string[]; // 可能是字符串，也可能是数组(class-validator)
  error?: string;
  statusCode?: number;
}

/**
 * 全局异常过滤
 */
@Catch()
export class ExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();
    // const request = ctx.getRequest<FastifyRequest>();

    let code = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    // 处理 NestJS 内置的 HTTP 异常 (如 404, 403 等)
    if (exception instanceof HttpException) {
      code = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        // 如果是字符串
        message = exceptionResponse;
      } else {
        // 如果是对象，安全断言为我们定义的接口
        const resObj = exceptionResponse as HttpExceptionResponse;
        // 处理 message (特别注意：class-validator 经常返回数组，需要 join)
        if (Array.isArray(resObj?.message)) {
          message = resObj.message.join(', ');
        } else {
          message =
            resObj.message || (exception as Error).message || 'Unknown Error';
        }
      }
    }
    // 处理 Prisma 的已知错误 (Known Request Error)
    else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      switch (exception.code) {
        case 'P2002': // 唯一约束冲突 (Unique constraint failed)
          code = HttpStatus.CONFLICT; // 409
          message = `Unique constraint failed on field: ${(exception.meta?.target as string[])?.join(', ')}`;
          break;
        case 'P2025': // 记录未找到 (Record not found)
          code = HttpStatus.NOT_FOUND; // 404
          message = 'Record not found';
          break;
        case 'P2003': // 外键约束失败 (Foreign key constraint failed)
          code = HttpStatus.BAD_REQUEST; // 400
          message = 'Foreign key constraint failed';
          break;
        default:
          // 其他 Prisma 错误暂时视为 500，但在日志中记录详情
          this.logger.error(`Prisma Error: ${exception.code}`, exception.stack);
          message = 'Database operation error';
          break;
      }
    }

    // 处理 Prisma 验证错误 (Validation Error)
    else if (exception instanceof Prisma.PrismaClientValidationError) {
      code = HttpStatus.BAD_REQUEST;
      message = 'Database validation failed'; // 不建议把详细的 Prisma 校验信息直接返给前端，太乱且不安全
      this.logger.warn(`Validation Error: ${exception.message}`);
    }

    // 未知错误 (Fallback)
    else {
      this.logger.error(
        'Unknown Exception',
        exception instanceof Error ? exception.stack : exception,
      );
      message =
        exception instanceof Error
          ? exception.message
          : 'Internal server error';
    }

    // 构造统一的 JSON 响应格式
    const responseBody: IHttpResponse<null> = {
      status: 'error',
      code: code,
      data: null,
      message,
      timestamp: new Date().toISOString(),
    };

    // 使用 Fastify 的方式发送响应
    response.status(code).send(responseBody);
  }
}
