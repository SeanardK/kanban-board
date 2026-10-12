import type { Person } from './boards.js';
import type { TestApp } from './harness.js';

export interface CardRow {
  id: number;
  columnId: number;
  title: string;
  position: number;
  assigneeId: string | null;
}

export interface ColumnRow {
  id: number;
  name: string;
  cards: CardRow[];
}

export async function columnsOf(app: TestApp, boardId: number, who: Person): Promise<ColumnRow[]> {
  const response = await app.http().get(`/api/boards/${boardId}`).set(who.headers).expect(200);
  return response.body.data.columns;
}

export async function addCard(
  app: TestApp,
  boardId: number,
  who: Person,
  columnId: number,
  title: string,
): Promise<number> {
  const response = await app
    .http()
    .post(`/api/boards/${boardId}/cards`)
    .set(who.headers)
    .send({ columnId, title })
    .expect(201);
  return response.body.data.id;
}
