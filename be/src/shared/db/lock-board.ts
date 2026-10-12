import type { EntityManager } from 'typeorm';

export async function lockBoard(manager: EntityManager, boardId: number) {
  await manager.query('SELECT id FROM boards WHERE id = $1 FOR UPDATE', [boardId]);
}
