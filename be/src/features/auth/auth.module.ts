import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { WriteThrottleGuard } from '../../shared/http/write-throttle.guard.js';
import { AuthGuard } from './auth.guard.js';
import { SigningKeys } from './signing-keys.js';
import { TokenVerifier } from './token-verifier.js';

@Global()
@Module({
  providers: [
    SigningKeys,
    TokenVerifier,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: WriteThrottleGuard },
  ],
  exports: [TokenVerifier],
})
export class AuthModule {}
