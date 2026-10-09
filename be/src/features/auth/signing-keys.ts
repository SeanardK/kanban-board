import { Injectable } from '@nestjs/common';
import { createRemoteJWKSet, type JWTVerifyGetKey } from 'jose';
import { Config } from '../../shared/config/config.js';

@Injectable()
export class SigningKeys {
  readonly resolve: JWTVerifyGetKey;

  constructor(config: Config) {
    this.resolve = createRemoteJWKSet(new URL(config.keycloakJwksUrl), { timeoutDuration: 5000 });
  }
}
