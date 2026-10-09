import { exportJWK, generateKeyPair, createLocalJWKSet, SignJWT } from 'jose';

export const issuer = 'http://keycloak.test/realms/seanard-portfolio';
export const audience = 'kanban-api';

const pair = await generateKeyPair('RS256');
const publicKey = { ...(await exportJWK(pair.publicKey)), kid: 'test', alg: 'RS256' };

export const localKeys = { resolve: createLocalJWKSet({ keys: [publicKey] }) };

interface TokenOptions {
  claims?: Record<string, unknown>;
  issuer?: string;
  audience?: string;
  expires?: string;
  key?: CryptoKey;
}

export function token(name: string, options: TokenOptions = {}) {
  return new SignJWT({
    email: `${name}@example.test`,
    email_verified: true,
    name: `Demo ${name}`,
    realm_access: { roles: ['portfolio-user'] },
    ...options.claims,
  })
    .setProtectedHeader({ alg: 'RS256', kid: 'test' })
    .setSubject(`user-${name}`)
    .setIssuer(options.issuer ?? issuer)
    .setAudience(options.audience ?? audience)
    .setExpirationTime(options.expires ?? '5m')
    .sign(options.key ?? pair.privateKey);
}

export const bearer = async (name: string, options?: TokenOptions) => ({
  Authorization: `Bearer ${await token(name, options)}`,
});
