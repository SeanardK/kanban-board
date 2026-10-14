import { CallHandler, ExecutionContext, Injectable, NestInterceptor, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { tap, type Observable } from 'rxjs';
import type { AuthenticatedRequest } from '../auth/identity.js';
import { RealtimeHub } from './realtime.hub.js';

export const Changes = (action: string) => SetMetadata('changes', action);

@Injectable()
export class ChangesInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly hub: RealtimeHub,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const action = this.reflector.get<string>('changes', context.getHandler());
    if (!action) return next.handle();
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    return next
      .handle()
      .pipe(tap(() => this.hub.changed(Number(request.params.boardId), action, request.identity!.id)));
  }
}
