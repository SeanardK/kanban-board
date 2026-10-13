import { Injectable } from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import { lockBoard } from '../../shared/db/lock-board.js';
import { ApiError } from '../../shared/http/errors.filter.js';
import { moveTo } from '../../shared/ordering.js';
import { BoardColumn } from '../columns/column.entity.js';
import { BoardAccess } from '../members/board-access.service.js';
import { BoardMember, type Role } from '../members/member.entity.js';
import type { CreateCardDto, MoveCardDto, UpdateCardDto } from './card.dto.js';
import { Card } from './card.entity.js';

export const cardView = (card: Card) => ({
  id: card.id,
  columnId: card.columnId,
  title: card.title,
  description: card.description,
  position: card.position,
  assigneeId: card.assigneeId,
  createdBy: card.createdBy,
  createdAt: card.createdAt,
  updatedAt: card.updatedAt,
});

export function assertMayChange(role: Role, card: Card, userId: string) {
  if (role !== 'member' || card.createdBy === userId || card.assigneeId === userId) return;
  throw new ApiError(403, 'You can only change cards you created or were assigned.');
}

export function assertMayAssign(role: Role, card: Card, userId: string, next: string | null) {
  if (role !== 'member') return;
  assertMayChange(role, card, userId);
  const takes = next === userId && (card.assigneeId === null || card.assigneeId === userId);
  const releases = next === null && card.assigneeId === userId;
  if (!takes && !releases) throw new ApiError(403, 'You can only assign yourself.');
}

const unknownColumn = () =>
  new ApiError(422, 'Check the highlighted fields.', { columnId: 'Choose a column on this board.' });

@Injectable()
export class CardsService {
  constructor(
    private readonly database: DataSource,
    private readonly access: BoardAccess,
  ) {}

  onBoard(boardId: number, manager: EntityManager = this.database.manager) {
    return manager.find(Card, { where: { boardId }, order: { position: 'ASC', id: 'ASC' } });
  }

  async create(boardId: number, userId: string, input: CreateCardDto) {
    await this.access.role(boardId, userId);
    return this.change(boardId, async (manager) => {
      await this.requireColumn(manager, boardId, input.columnId);
      const position = await manager.countBy(Card, { columnId: input.columnId });
      const card = await manager.save(
        manager.create(Card, {
          boardId,
          columnId: input.columnId,
          title: input.title,
          description: input.description ?? null,
          position,
          assigneeId: null,
          createdBy: userId,
        }),
      );
      return cardView(card);
    });
  }

  async update(boardId: number, userId: string, cardId: number, input: UpdateCardDto) {
    const role = await this.access.role(boardId, userId);
    return this.change(boardId, async (manager) => {
      const card = await this.find(manager, boardId, cardId);
      if (input.title !== undefined || input.description !== undefined) assertMayChange(role, card, userId);
      if (input.assigneeId !== undefined && input.assigneeId !== card.assigneeId) {
        assertMayAssign(role, card, userId, input.assigneeId);
        await this.requireMember(manager, boardId, input.assigneeId);
        card.assigneeId = input.assigneeId;
      }
      if (input.title !== undefined) card.title = input.title;
      if (input.description !== undefined) card.description = input.description;
      return cardView(await manager.save(card));
    });
  }

  async move(boardId: number, userId: string, cardId: number, input: MoveCardDto) {
    const role = await this.access.role(boardId, userId);
    return this.change(boardId, async (manager) => {
      const card = await this.find(manager, boardId, cardId);
      assertMayChange(role, card, userId);
      await this.requireColumn(manager, boardId, input.columnId);
      const from = card.columnId;
      const target = await this.inColumn(manager, input.columnId);
      const existing = target.find((other) => other.id === card.id) ?? card;
      const order = moveTo(target, existing, input.position);
      existing.columnId = input.columnId;
      await this.renumber(manager, order, existing);
      const affected = [...order];
      if (from !== input.columnId) {
        const left = await this.inColumn(manager, from);
        await this.renumber(manager, left);
        affected.push(...left);
      }
      return affected.map(cardView);
    });
  }

  async remove(boardId: number, userId: string, cardId: number) {
    const role = await this.access.role(boardId, userId);
    await this.change(boardId, async (manager) => {
      const card = await this.find(manager, boardId, cardId);
      assertMayChange(role, card, userId);
      await manager.delete(Card, { id: card.id });
      await this.renumber(manager, await this.inColumn(manager, card.columnId));
    });
  }

  async find(manager: EntityManager, boardId: number, cardId: number) {
    const card = await manager.findOneBy(Card, { id: cardId, boardId });
    if (!card) throw new ApiError(404, 'That card was not found.');
    return card;
  }

  change<T>(boardId: number, work: (manager: EntityManager) => Promise<T>) {
    return this.database.transaction(async (manager) => {
      await lockBoard(manager, boardId);
      return work(manager);
    });
  }

  private inColumn(manager: EntityManager, columnId: number) {
    return manager.find(Card, { where: { columnId }, order: { position: 'ASC', id: 'ASC' } });
  }

  private async requireMember(manager: EntityManager, boardId: number, userId: string | null) {
    if (userId === null || (await manager.existsBy(BoardMember, { boardId, userId }))) return;
    throw new ApiError(422, 'Check the highlighted fields.', {
      assigneeId: 'Choose a member of this board.',
    });
  }

  private async requireColumn(manager: EntityManager, boardId: number, columnId: number) {
    if (!(await manager.existsBy(BoardColumn, { id: columnId, boardId }))) throw unknownColumn();
  }

  private async renumber(manager: EntityManager, cards: Card[], moved?: Card) {
    for (const [position, card] of cards.entries()) {
      const isMoved = card === moved;
      if (!isMoved && card.position === position) continue;
      card.position = position;
      await manager.update(
        Card,
        { id: card.id },
        isMoved ? { position, columnId: card.columnId } : { position },
      );
    }
  }
}
