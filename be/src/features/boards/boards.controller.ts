import { Body, Controller, Delete, Get, Patch, Post } from '@nestjs/common';
import { Changes } from '../realtime/changes.js';
import { Message } from '../../shared/http/envelope.js';
import { Id } from '../../shared/http/id.pipe.js';
import { CurrentUser, type Identity } from '../auth/identity.js';
import { CreateBoardDto, UpdateBoardDto } from './board.dto.js';
import { BoardsService } from './boards.service.js';

@Controller('boards')
export class BoardsController {
  constructor(private readonly boards: BoardsService) {}

  @Get()
  @Message('Boards found.')
  list(@CurrentUser() user: Identity) {
    return this.boards.list(user.id);
  }

  @Post()
  @Message('Board created.')
  create(@CurrentUser() user: Identity, @Body() input: CreateBoardDto) {
    return this.boards.create(user.id, input);
  }

  @Get(':boardId')
  @Message('Board found.')
  read(@Id('boardId') boardId: number, @CurrentUser() user: Identity) {
    return this.boards.read(boardId, user.id);
  }

  @Patch(':boardId')
  @Changes('board_updated')
  @Message('Board updated.')
  update(@Id('boardId') boardId: number, @CurrentUser() user: Identity, @Body() input: UpdateBoardDto) {
    return this.boards.update(boardId, user.id, input);
  }

  @Delete(':boardId')
  @Changes('board_deleted')
  @Message('Board deleted.')
  remove(@Id('boardId') boardId: number, @CurrentUser() user: Identity) {
    return this.boards.remove(boardId, user.id);
  }
}
