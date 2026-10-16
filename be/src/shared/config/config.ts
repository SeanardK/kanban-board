export interface Smtp {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
}

export class Config {
  readonly appUrl: string;
  readonly mailFrom: string;
  readonly smtp: Smtp | null;
  readonly port: number;
  readonly databaseUrl: string;
  readonly runMigrations: boolean;
  readonly runSeed: boolean;
  readonly trustProxy: number;
  readonly writeRateLimit: number;
  readonly keycloakIssuer: string;
  readonly keycloakJwksUrl: string;
  readonly keycloakAudience: string;

  constructor(source: Record<string, string | undefined>) {
    const problems: string[] = [];

    const text = (name: string, fallback?: string) => {
      const value = source[name] || fallback;
      if (value === undefined) problems.push(`${name} is required`);
      return value ?? '';
    };
    const whole = (name: string, fallback: number) => {
      const value = Number(source[name] || fallback);
      if (!Number.isInteger(value) || value < 0) problems.push(`${name} must be a whole number`);
      return value;
    };

    this.port = whole('PORT', 3000);
    this.databaseUrl = text('DATABASE_URL');
    this.runMigrations = source.RUN_MIGRATIONS === 'true';
    this.runSeed = source.RUN_SEED === 'true';
    this.trustProxy = whole('TRUST_PROXY', 0);
    this.writeRateLimit = whole('WRITE_RATE_LIMIT', 60);
    this.keycloakIssuer = text('KEYCLOAK_ISSUER');
    this.keycloakJwksUrl = text('KEYCLOAK_JWKS_URL', `${this.keycloakIssuer}/protocol/openid-connect/certs`);
    this.keycloakAudience = text('KEYCLOAK_AUDIENCE', 'kanban-api');

    this.appUrl = text('APP_URL', 'http://localhost:4400');
    this.mailFrom = text('MAIL_FROM', 'Kanban <no-reply@kanban.local>');
    this.smtp = source.SMTP_HOST
      ? {
          host: source.SMTP_HOST,
          port: whole('SMTP_PORT', 587),
          secure: source.SMTP_SECURE === 'true',
          user: source.SMTP_USER ?? '',
          password: source.SMTP_PASSWORD ?? '',
        }
      : null;

    if (problems.length) throw new Error(`Invalid environment. ${problems.join('; ')}`);
  }
}
