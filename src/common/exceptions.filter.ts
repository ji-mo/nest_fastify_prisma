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

interface HttpExceptionResponse {
  message: string | string[]; // 可能是字符串，也可能是数组(class-validator)
  error?: string;
  statusCode?: number;
}

@Catch()
export class ExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();
    // const request = ctx.getRequest<FastifyRequest>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let code = 'INTERNAL_SERVER_ERROR';

    // 处理 NestJS 内置的 HTTP 异常 (如 404, 403 等)
    if (exception instanceof HttpException) {
      status = exception.getStatus();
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
        code = resObj.error || 'HTTP_EXCEPTION';
      }
    }

    // 处理 Prisma 的已知错误 (Known Request Error)
    else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      switch (exception.code) {
        case 'P2002': // 唯一约束冲突 (Unique constraint failed)
          status = HttpStatus.CONFLICT; // 409
          message = `Unique constraint failed on field: ${(exception.meta?.target as string[])?.join(', ')}`;
          code = 'CONFLICT';
          break;
        case 'P2025': // 记录未找到 (Record not found)
          status = HttpStatus.NOT_FOUND; // 404
          message = 'Record not found';
          code = 'NOT_FOUND';
          break;
        case 'P2003': // 外键约束失败 (Foreign key constraint failed)
          status = HttpStatus.BAD_REQUEST; // 400
          message = 'Foreign key constraint failed';
          code = 'BAD_REQUEST';
          break;
        default:
          // 其他 Prisma 错误暂时视为 500，但在日志中记录详情
          this.logger.error(`Prisma Error: ${exception.code}`, exception.stack);
          break;
      }
    }

    // 处理 Prisma 验证错误 (Validation Error)
    else if (exception instanceof Prisma.PrismaClientValidationError) {
      status = HttpStatus.BAD_REQUEST;
      message = 'Invalid data input'; // 不建议把详细的 Prisma 校验信息直接返给前端，太乱且不安全
      code = 'VALIDATION_ERROR';
      this.logger.warn(`Validation Error: ${exception.message}`);
    }

    // 未知错误 (Fallback)
    else {
      this.logger.error(
        'Unknown Exception',
        exception instanceof Error ? exception.stack : exception,
      );
    }

    // 构造统一的 JSON 响应格式
    const responseBody = {
      status: status,
      code,
      data: null,
      message,
      timestamp: new Date().toISOString(),
      // path: request.url,
      // method: request.method,
    };

    // 使用 Fastify 的方式发送响应
    response.status(status).send(responseBody);
  }
}
