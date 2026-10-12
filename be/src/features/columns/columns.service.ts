import { Injectable } from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import { lockBoard } from '../../shared/db/lock-board.js';
import { ApiError } from '../../shared/http/errors.filter.js';
import { moveTo } from '../../shared/ordering.js';
import { BoardAccess } from '../members/board-access.service.js';
import type { CreateColumnDto, UpdateColumnDto } from './column.dto.js';
import { BoardColumn } from './column.entity.js';

export const defaultColumns = ['To do', 'In progress', 'Done'];

export const columnView = ({ id, name, position }: BoardColumn) => ({ id, name, position });

@Injectable()
export class ColumnsService {
  constructor(
    private readonly database: DataSource,
    private readonly access: BoardAccess,
  ) {}

  ordered(boardId: number, manager: EntityManager = this.database.manager) {
    return manager.find(BoardColumn, { where: { boardId }, order: { position: 'ASC', id: 'ASC' } });
  }

  async create(boardId: number, userId: string, input: CreateColumnDto) {
    await this.access.require(boardId, userId, ['owner', 'admin']);
    return this.change(boardId, async (manager, columns) => {
      const column = await manager.save(
        manager.create(BoardColumn, { boardId, name: input.name, position: columns.length }),
      );
      return columnView(column);
    });
  }

  async update(boardId: number, userId: string, columnId: number, input: UpdateColumnDto) {
    await this.access.require(boardId, userId, ['owner', 'admin']);
    return this.change(boardId, async (manager, columns) => {
      const column = this.pick(columns, columnId);
      if (input.name !== undefined) {
        column.name = input.name;
        await manager.update(BoardColumn, { id: column.id }, { name: input.name });
      }
      const order = input.position === undefined ? columns : moveTo(columns, column, input.position);
      await this.renumber(manager, order);
      return order.map(columnView);
    });
  }

  async remove(boardId: number, userId: string, columnId: number) {
    await this.access.require(boardId, userId, ['owner', 'admin']);
    await this.change(boardId, async (manager, columns) => {
      const column = this.pick(columns, columnId);
      await manager.delete(BoardColumn, { id: column.id });
      await this.renumber(
        manager,
        columns.filter((other) => other !== column),
      );
    });
  }

  private pick(columns: BoardColumn[], columnId: number) {
    const column = columns.find((item) => item.id === columnId);
    if (!column) throw new ApiError(404, 'That column was not found.');
    return column;
  }

  private change<T>(boardId: number, work: (manager: EntityManager, columns: BoardColumn[]) => Promise<T>) {
    return this.database.transaction(async (manager) => {
      await lockBoard(manager, boardId);
      return work(manager, await this.ordered(boardId, manager));
    });
  }

  private async renumber(manager: EntityManager, columns: BoardColumn[]) {
    for (const [position, column] of columns.entries()) {
      if (column.position === position) continue;
      column.position = position;
      await manager.update(BoardColumn, { id: column.id }, { position });
    }
  }
}
