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
    return boards.map((board) => summary(board, roles.get(board.id)!));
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
    const cards = (await this.cards.onBoard(boardId)).map(cardView);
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
