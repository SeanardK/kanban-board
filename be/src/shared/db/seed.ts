import type { DataSource } from 'typeorm';
import { defaultColumns } from '../../features/columns/columns.service.js';

export const demoUsers = [
  { id: '00000000-0000-4000-8000-000000000001', username: 'demo-ana', name: 'Demo Ana', role: 'owner' },
  { id: '00000000-0000-4000-8000-000000000002', username: 'demo-budi', name: 'Demo Budi', role: 'admin' },
  { id: '00000000-0000-4000-8000-000000000003', username: 'demo-citra', name: 'Demo Citra', role: 'member' },
];

const demoCards = [
  { column: 0, title: 'Demo: write the launch checklist', assignee: 2 },
  { column: 0, title: 'Demo: collect feedback from the team', assignee: null },
  { column: 1, title: 'Demo: tidy up the onboarding page', assignee: 1 },
  { column: 2, title: 'Demo: choose a name for the project', assignee: 0 },
];

export async function seedDemoData(database: DataSource): Promise<boolean> {
  return database.transaction(async (manager) => {
    const [existing] = await manager.query('SELECT 1 FROM boards LIMIT 1');
    if (existing) return false;

    for (const user of demoUsers) {
      await manager.query(
        `INSERT INTO users (id, email, name, email_verified) VALUES ($1, $2, $3, true)
         ON CONFLICT (id) DO NOTHING`,
        [user.id, `${user.username}@example.test`, user.name],
      );
    }
    const owner = demoUsers[0]!.id;
    const [board] = await manager.query(
      'INSERT INTO boards (owner_id, name, description) VALUES ($1, $2, $3) RETURNING id',
      [owner, 'Demo launch board', 'Sample data for trying the application.'],
    );
    for (const user of demoUsers) {
      await manager.query('INSERT INTO board_members (board_id, user_id, role) VALUES ($1, $2, $3)', [
        board.id,
        user.id,
        user.role,
      ]);
    }
    const columnIds: number[] = [];
    for (const [position, name] of defaultColumns.entries()) {
      const [column] = await manager.query(
        'INSERT INTO board_columns (board_id, name, position) VALUES ($1, $2, $3) RETURNING id',
        [board.id, name, position],
      );
      columnIds.push(column.id);
    }
    const positions = new Map<number, number>();
    for (const card of demoCards) {
      const position = positions.get(card.column) ?? 0;
      positions.set(card.column, position + 1);
      await manager.query(
        `INSERT INTO cards (board_id, column_id, title, position, assigned_to, created_by)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          board.id,
          columnIds[card.column],
          card.title,
          position,
          card.assignee === null ? null : demoUsers[card.assignee]!.id,
          owner,
        ],
      );
    }
    return true;
  });
}
