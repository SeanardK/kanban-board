import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Cards1000000000005 implements MigrationInterface {
  name = 'Cards1000000000005';

  async up(runner: QueryRunner) {
    await runner.query('ALTER TABLE board_columns ADD CONSTRAINT board_columns_board UNIQUE (id, board_id)');
    await runner.query(`
      CREATE TABLE cards (
        id serial PRIMARY KEY,
        board_id integer NOT NULL REFERENCES boards (id) ON DELETE CASCADE,
        column_id integer NOT NULL,
        title varchar(255) NOT NULL,
        description text,
        position integer NOT NULL CHECK (position >= 0),
        assigned_to varchar(255) REFERENCES users (id),
        created_by varchar(255) NOT NULL REFERENCES users (id),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        FOREIGN KEY (column_id, board_id) REFERENCES board_columns (id, board_id) ON DELETE CASCADE
      )
    `);
    await runner.query('CREATE INDEX cards_order ON cards (column_id, position)');
    await runner.query('CREATE INDEX cards_board ON cards (board_id)');
  }

  async down(runner: QueryRunner) {
    await runner.query('DROP TABLE cards');
    await runner.query('ALTER TABLE board_columns DROP CONSTRAINT board_columns_board');
  }
}
