import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Users1000000000001 implements MigrationInterface {
  name = 'Users1000000000001';

  async up(runner: QueryRunner) {
    await runner.query(`
      CREATE TABLE users (
        id varchar(255) PRIMARY KEY,
        email varchar(254) NOT NULL,
        name varchar(255) NOT NULL,
        email_verified boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await runner.query('CREATE INDEX users_email ON users (email)');
  }

  async down(runner: QueryRunner) {
    await runner.query('DROP TABLE users');
  }
}
