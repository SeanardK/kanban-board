import { Body, Controller, Delete, Get, Post } from '@nestjs/common';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Changes } from '../realtime/changes.js';
import { Message } from '../../shared/http/envelope.js';
import { Id } from '../../shared/http/id.pipe.js';
import { Trimmed } from '../../shared/http/text.js';
import { CurrentUser, type Identity } from '../auth/identity.js';
import { CommentsService } from './comments.service.js';

const textRules = { message: 'Use 1 to 2000 characters.' };

export class CreateCommentDto {
  @Trimmed()
  @MaxLength(2000, textRules)
  @IsNotEmpty(textRules)
  @IsString(textRules)
  text: string;
}

@Controller('boards/:boardId')
export class CommentsController {
  constructor(private readonly comments: CommentsService) {}

  @Get('cards/:cardId/comments')
  @Message('Comments found.')
  list(@Id('boardId') boardId: number, @Id('cardId') cardId: number, @CurrentUser() user: Identity) {
    return this.comments.list(boardId, user.id, cardId);
  }

  @Post('cards/:cardId/comments')
  @Changes('comment_added')
  @Message('Comment added.')
  create(
    @Id('boardId') boardId: number,
    @Id('cardId') cardId: number,
    @CurrentUser() user: Identity,
    @Body() input: CreateCommentDto,
  ) {
    return this.comments.create(boardId, user.id, cardId, input.text);
  }

  @Delete('comments/:id')
  @Changes('comment_deleted')
  @Message('Comment deleted.')
  remove(@Id('boardId') boardId: number, @Id('id') id: number, @CurrentUser() user: Identity) {
    return this.comments.remove(boardId, user.id, id);
  }
}
