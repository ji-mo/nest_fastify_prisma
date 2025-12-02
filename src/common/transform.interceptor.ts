import { IHttpResponse } from '@/type/common/response';
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { FastifyReply } from 'fastify';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/**
 * 拦截器
 */
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  IHttpResponse<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<IHttpResponse<T>> {
    return next.handle().pipe(
      map((data: NonNullable<T>) => {
        const ctx = context.switchToHttp();
        const response = ctx.getResponse<FastifyReply>();
        const code = response.statusCode || 200;

        return {
          status: 'ok',
          code: code,
          data: data ?? null,
          message: 'success',
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }
}
