import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Activities1000000000007 implements MigrationInterface {
  name = 'Activities1000000000007';

  async up(runner: QueryRunner) {
    await runner.query(`
      CREATE TABLE activities (
        id serial PRIMARY KEY,
        board_id integer NOT NULL REFERENCES boards (id) ON DELETE CASCADE,
        actor_id varchar(255) NOT NULL REFERENCES users (id),
        action varchar(50) NOT NULL,
        details jsonb NOT NULL DEFAULT '{}',
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await runner.query('CREATE INDEX activities_board ON activities (board_id, id DESC)');
  }

  async down(runner: QueryRunner) {
    await runner.query('DROP TABLE activities');
  }
}
