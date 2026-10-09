import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import type { Request } from 'express';

export interface Identity {
  id: string;
  email: string;
  emailVerified: boolean;
  name: string;
  expiresAt: number;
}

export type AuthenticatedRequest = Request & { identity?: Identity };

export const publicRoute = 'public';
export const Public = () => SetMetadata(publicRoute, true);

export const CurrentUser = createParamDecorator(
  (_: unknown, context: ExecutionContext) => context.switchToHttp().getRequest<AuthenticatedRequest>().identity,
);
