import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Identity } from '../auth/identity.js';

type SeenListener = (identity: Identity) => Promise<void>;

@Injectable()
export class UsersService {
  private readonly listeners: SeenListener[] = [];

  constructor(private readonly database: DataSource) {}

  onSeen(listener: SeenListener) {
    this.listeners.push(listener);
  }

  async record(identity: Identity) {
    await this.database.query(
      `INSERT INTO users (id, email, name, email_verified) VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO UPDATE SET email = $2, name = $3, email_verified = $4, updated_at = now()
       WHERE (users.email, users.name, users.email_verified) IS DISTINCT FROM ($2, $3, $4)`,
      [identity.id, identity.email, identity.name.slice(0, 255), identity.emailVerified],
    );
    for (const listener of this.listeners) await listener(identity);
  }
}
