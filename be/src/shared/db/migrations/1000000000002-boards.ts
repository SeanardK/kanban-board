import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Boards1000000000002 implements MigrationInterface {
  name = 'Boards1000000000002';

  async up(runner: QueryRunner) {
    await runner.query(`
      CREATE TABLE boards (
        id serial PRIMARY KEY,
        owner_id varchar(255) NOT NULL REFERENCES users (id),
        name varchar(255) NOT NULL,
        description text,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await runner.query(`
      CREATE TABLE board_members (
        id serial PRIMARY KEY,
        board_id integer NOT NULL REFERENCES boards (id) ON DELETE CASCADE,
        user_id varchar(255) NOT NULL REFERENCES users (id),
        role varchar(10) NOT NULL CHECK (role IN ('owner', 'admin', 'member')),
        joined_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (board_id, user_id)
      )
    `);
    await runner.query('CREATE INDEX board_members_user ON board_members (user_id)');
    await runner.query(
      "CREATE UNIQUE INDEX board_members_one_owner ON board_members (board_id) WHERE role = 'owner'",
    );
  }

  async down(runner: QueryRunner) {
    await runner.query('DROP TABLE board_members');
    await runner.query('DROP TABLE boards');
  }
}
