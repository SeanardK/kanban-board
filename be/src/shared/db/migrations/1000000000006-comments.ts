import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Comments1000000000006 implements MigrationInterface {
  name = 'Comments1000000000006';

  async up(runner: QueryRunner) {
    await runner.query(`
      CREATE TABLE comments (
        id serial PRIMARY KEY,
        card_id integer NOT NULL REFERENCES cards (id) ON DELETE CASCADE,
        user_id varchar(255) NOT NULL REFERENCES users (id),
        text text NOT NULL CHECK (char_length(text) <= 2000),
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await runner.query('CREATE INDEX comments_card ON comments (card_id, id)');
  }

  async down(runner: QueryRunner) {
    await runner.query('DROP TABLE comments');
  }
}
