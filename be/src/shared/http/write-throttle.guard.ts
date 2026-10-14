import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { AuthenticatedRequest } from '../../features/auth/identity.js';
import { ApiError } from './errors.filter.js';

@Injectable()
export class WriteThrottleGuard extends ThrottlerGuard {
  protected override async shouldSkip(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    return context.getType() !== 'http' || request.method === 'GET' || !request.identity;
  }

  protected override async getTracker(request: Record<string, unknown>) {
    return (request as unknown as AuthenticatedRequest).identity!.id;
  }

  protected override async throwThrottlingException(): Promise<void> {
    throw new ApiError(429, 'Too many requests. Try again in a minute.');
  }
}
