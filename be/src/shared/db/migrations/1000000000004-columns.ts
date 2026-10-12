import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Columns1000000000004 implements MigrationInterface {
  name = 'Columns1000000000004';

  async up(runner: QueryRunner) {
    await runner.query(`
      CREATE TABLE board_columns (
        id serial PRIMARY KEY,
        board_id integer NOT NULL REFERENCES boards (id) ON DELETE CASCADE,
        name varchar(255) NOT NULL,
        position integer NOT NULL CHECK (position >= 0),
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await runner.query('CREATE INDEX board_columns_order ON board_columns (board_id, position)');
  }

  async down(runner: QueryRunner) {
    await runner.query('DROP TABLE board_columns');
  }
}
