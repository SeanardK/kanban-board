import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ActivityService } from '../activity/activity.service.js';
import { cardView, CardsService } from '../cards/cards.service.js';
import { BoardColumn } from '../columns/column.entity.js';
import { columnView, ColumnsService, defaultColumns } from '../columns/columns.service.js';
import { BoardAccess } from '../members/board-access.service.js';
import { BoardMember, type Role } from '../members/member.entity.js';
import { MembersService } from '../members/members.service.js';
import { CreateBoardDto, UpdateBoardDto } from './board.dto.js';
import { Board } from './board.entity.js';

const summary = (board: Board, role: Role) => ({
  id: board.id,
  name: board.name,
  description: board.description,
  role,
  createdAt: board.createdAt,
  updatedAt: board.updatedAt,
});

@Injectable()
export class BoardsService {
  constructor(
    private readonly activity: ActivityService,
    private readonly database: DataSource,
    private readonly access: BoardAccess,
    private readonly columns: ColumnsService,
    private readonly cards: CardsService,
    private readonly members: MembersService,
  ) {}

  async list(userId: string) {
    const memberships = await this.database.manager.findBy(BoardMember, { userId });
    if (memberships.length === 0) return [];
    const roles = new Map(memberships.map((member) => [member.boardId, member.role]));
    const boards = await this.database.manager
      .createQueryBuilder(Board, 'board')
      .where('board.id IN (:...ids)', { ids: [...roles.keys()] })
      .orderBy('board.updatedAt', 'DESC')
      .addOrderBy('board.id', 'DESC')
      .getMany();
    const ids = [...roles.keys()];
    const columns: { boardId: number; id: number; name: string; cards: number }[] = await this.database.query(
      `SELECT c.board_id AS "boardId", c.id, c.name, count(d.id)::int AS cards
       FROM board_columns c LEFT JOIN cards d ON d.column_id = c.id
       WHERE c.board_id = ANY($1) GROUP BY c.id ORDER BY c.position, c.id`,
      [ids],
    );
    const members: { boardId: number; userId: string; name: string }[] = await this.database.query(
      `SELECT m.board_id AS "boardId", m.user_id AS "userId", u.name
       FROM board_members m JOIN users u ON u.id = m.user_id
       WHERE m.board_id = ANY($1) ORDER BY m.joined_at, m.id`,
      [ids],
    );
    return boards.map((board) => ({
      ...summary(board, roles.get(board.id)!),
      columns: columns
        .filter((column) => column.boardId === board.id)
        .map(({ id, name, cards }) => ({ id, name, cards })),
      members: members
        .filter((member) => member.boardId === board.id)
        .map(({ userId, name }) => ({ userId, name })),
    }));
  }

  create(userId: string, input: CreateBoardDto) {
    return this.database.transaction(async (manager) => {
      const board = await manager.save(
        manager.create(Board, {
          ownerId: userId,
          name: input.name,
          description: input.description ?? null,
        }),
      );
      await manager.insert(BoardMember, { boardId: board.id, userId, role: 'owner' });
      await manager.insert(
        BoardColumn,
        defaultColumns.map((name, position) => ({ boardId: board.id, name, position })),
      );
      await this.activity.record({ boardId: board.id, actorId: userId, action: 'board_created' }, manager);
      return summary(board, 'owner');
    });
  }

  async read(boardId: number, userId: string) {
    const role = await this.access.role(boardId, userId);
    const board = await this.database.manager.findOneByOrFail(Board, { id: boardId });
    const columns = await this.columns.ordered(boardId);
    const counts: { cardId: number; total: number }[] = await this.database.query(
      `SELECT m.card_id AS "cardId", count(*)::int AS total FROM comments m
       JOIN cards d ON d.id = m.card_id WHERE d.board_id = $1 GROUP BY m.card_id`,
      [boardId],
    );
    const comments = new Map(counts.map((row) => [row.cardId, row.total]));
    const cards = (await this.cards.onBoard(boardId)).map((card) => ({
      ...cardView(card),
      commentCount: comments.get(card.id) ?? 0,
    }));
    return {
      ...summary(board, role),
      columns: columns.map((column) => ({
        ...columnView(column),
        cards: cards.filter((card) => card.columnId === column.id),
      })),
      members: await this.members.members(boardId),
    };
  }

  async update(boardId: number, userId: string, input: UpdateBoardDto) {
    await this.access.require(boardId, userId, ['owner']);
    const board = await this.database.manager.findOneByOrFail(Board, { id: boardId });
    if (input.name !== undefined) board.name = input.name;
    if (input.description !== undefined) board.description = input.description;
    const saved = await this.database.manager.save(board);
    await this.activity.record({ boardId, actorId: userId, action: 'board_updated' });
    return summary(saved, 'owner');
  }

  async remove(boardId: number, userId: string) {
    await this.access.require(boardId, userId, ['owner']);
    await this.database.manager.delete(Board, { id: boardId });
  }
}
