import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Invitations1000000000003 implements MigrationInterface {
  name = 'Invitations1000000000003';

  async up(runner: QueryRunner) {
    await runner.query(`
      CREATE TABLE board_invitations (
        id serial PRIMARY KEY,
        board_id integer NOT NULL REFERENCES boards (id) ON DELETE CASCADE,
        email varchar(254) NOT NULL,
        role varchar(10) NOT NULL CHECK (role IN ('admin', 'member')),
        invited_by varchar(255) NOT NULL REFERENCES users (id),
        created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (board_id, email)
      )
    `);
    await runner.query('CREATE INDEX board_invitations_email ON board_invitations (email)');
  }

  async down(runner: QueryRunner) {
    await runner.query('DROP TABLE board_invitations');
  }
}
