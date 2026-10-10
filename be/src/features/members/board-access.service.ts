import { Injectable } from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import { ApiError } from '../../shared/http/errors.filter.js';
import { BoardMember, type Role } from './member.entity.js';

const forbidden = () => new ApiError(403, 'Your role on this board does not allow that.');

@Injectable()
export class BoardAccess {
  constructor(private readonly database: DataSource) {}

  async role(boardId: number, userId: string, manager: EntityManager = this.database.manager): Promise<Role> {
    const member = await manager.findOneBy(BoardMember, { boardId, userId });
    if (!member) throw new ApiError(404, 'That board was not found.');
    return member.role;
  }

  async require(boardId: number, userId: string, allowed: Role[], manager?: EntityManager): Promise<Role> {
    const role = await this.role(boardId, userId, manager);
    if (!allowed.includes(role)) throw forbidden();
    return role;
  }
}
