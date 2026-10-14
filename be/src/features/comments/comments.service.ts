import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ApiError } from '../../shared/http/errors.filter.js';
import { ActivityService } from '../activity/activity.service.js';
import { CardsService } from '../cards/cards.service.js';
import { BoardAccess } from '../members/board-access.service.js';
import { Comment } from './comment.entity.js';

export interface CommentView {
  id: number;
  cardId: number;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: Date;
}

const select = `SELECT c.id, c.card_id AS "cardId", c.user_id AS "authorId", u.name AS "authorName",
  c.text, c.created_at AS "createdAt" FROM comments c JOIN users u ON u.id = c.user_id`;

@Injectable()
export class CommentsService {
  constructor(
    private readonly activity: ActivityService,
    private readonly database: DataSource,
    private readonly access: BoardAccess,
    private readonly cards: CardsService,
  ) {}

  async list(boardId: number, userId: string, cardId: number): Promise<CommentView[]> {
    await this.access.role(boardId, userId);
    await this.cards.find(this.database.manager, boardId, cardId);
    return this.database.query(`${select} WHERE c.card_id = $1 ORDER BY c.id`, [cardId]);
  }

  async create(boardId: number, userId: string, cardId: number, text: string): Promise<CommentView> {
    await this.access.role(boardId, userId);
    const card = await this.cards.find(this.database.manager, boardId, cardId);
    const comment = await this.database.manager.save(
      this.database.manager.create(Comment, { cardId, authorId: userId, text }),
    );
    await this.activity.record({
      boardId,
      actorId: userId,
      action: 'comment_added',
      details: { card: card.title },
    });
    const [view] = await this.database.query(`${select} WHERE c.id = $1`, [comment.id]);
    return view;
  }

  async remove(boardId: number, userId: string, commentId: number) {
    const role = await this.access.role(boardId, userId);
    const [comment] = await this.database.query(
      `SELECT c.user_id AS "authorId" FROM comments c JOIN cards d ON d.id = c.card_id
       WHERE c.id = $1 AND d.board_id = $2`,
      [commentId, boardId],
    );
    if (!comment) throw new ApiError(404, 'That comment was not found.');
    if (role === 'member' && comment.authorId !== userId) {
      throw new ApiError(403, 'You can only delete your own comments.');
    }
    await this.database.manager.delete(Comment, { id: commentId });
    await this.activity.record({ boardId, actorId: userId, action: 'comment_deleted' });
  }
}
