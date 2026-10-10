import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { from, switchMap, type Observable } from 'rxjs';
import type { AuthenticatedRequest } from '../auth/identity.js';
import { UsersService } from './users.service.js';

@Injectable()
export class RecordUserInterceptor implements NestInterceptor {
  constructor(private readonly users: UsersService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const identity = context.switchToHttp().getRequest<AuthenticatedRequest>().identity;
    if (!identity) return next.handle();
    return from(this.users.record(identity)).pipe(switchMap(() => next.handle()));
  }
}
