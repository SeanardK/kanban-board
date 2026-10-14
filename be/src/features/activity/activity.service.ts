import { Injectable } from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import { Page } from '../../shared/http/envelope.js';
import { BoardAccess } from '../members/board-access.service.js';
import { Activity } from './activity.entity.js';

export interface Entry {
  boardId: number;
  actorId: string;
  action: string;
  details?: Record<string, string>;
}

@Injectable()
export class ActivityService {
  constructor(
    private readonly database: DataSource,
    private readonly access: BoardAccess,
  ) {}

  async record(entry: Entry, manager: EntityManager = this.database.manager) {
    await manager.insert(Activity, { ...entry, details: entry.details ?? {} });
  }

  async list(boardId: number, userId: string, page: number, limit: number) {
    await this.access.role(boardId, userId);
    const total = await this.database.manager.countBy(Activity, { boardId });
    const items = await this.database.query(
      `SELECT a.id, a.action, a.actor_id AS "actorId", u.name AS "actorName", a.details,
         a.created_at AS "createdAt"
       FROM activities a JOIN users u ON u.id = a.actor_id
       WHERE a.board_id = $1 ORDER BY a.id DESC LIMIT $2 OFFSET $3`,
      [boardId, limit, (page - 1) * limit],
    );
    return new Page(items, { page, limit, total });
  }
}
