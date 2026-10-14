import { CallHandler, ExecutionContext, Injectable, NestInterceptor, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { map, type Observable } from 'rxjs';

export const Message = (message: string) => SetMetadata('message', message);

export class Page<T> {
  constructor(
    readonly items: T[],
    readonly meta: Record<string, unknown>,
  ) {}
}

@Injectable()
export class EnvelopeInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();
    const message = this.reflector.get<string>('message', context.getHandler()) ?? 'ok';
    return next
      .handle()
      .pipe(
        map((result: unknown) =>
          result instanceof Page
            ? { message, data: result.items, meta: result.meta }
            : { message, data: result ?? null },
        ),
      );
  }
}
