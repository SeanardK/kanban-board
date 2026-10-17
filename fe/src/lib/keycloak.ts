import Keycloak from 'keycloak-js';
import type { AuthSession } from './session';

export interface RuntimeConfig {
  keycloakUrl: string;
  keycloakRealm: string;
  keycloakClientId: string;
}

export async function loadConfig(): Promise<RuntimeConfig> {
  const response = await fetch('/config.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Configuration is missing.');
  return (await response.json()) as RuntimeConfig;
}

export async function startKeycloak(config: RuntimeConfig): Promise<AuthSession> {
  const keycloak = new Keycloak({
    url: config.keycloakUrl,
    realm: config.keycloakRealm,
    clientId: config.keycloakClientId,
  });
  await keycloak.init({ onLoad: 'login-required', pkceMethod: 'S256', checkLoginIframe: false });

  return {
    async token() {
      try {
        await keycloak.updateToken(30);
      } catch {
        await keycloak.login();
      }
      return keycloak.token ?? '';
    },
    login: () => keycloak.login(),
    logout: () => keycloak.logout({ redirectUri: `${window.location.origin}/` }),
  };
}
