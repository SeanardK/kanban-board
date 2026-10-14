import { Body, Controller, Delete, Patch, Post } from '@nestjs/common';
import { Changes } from '../realtime/changes.js';
import { Message } from '../../shared/http/envelope.js';
import { Id } from '../../shared/http/id.pipe.js';
import { CurrentUser, type Identity } from '../auth/identity.js';
import { CreateColumnDto, UpdateColumnDto } from './column.dto.js';
import { ColumnsService } from './columns.service.js';

@Controller('boards/:boardId/columns')
export class ColumnsController {
  constructor(private readonly columns: ColumnsService) {}

  @Post()
  @Changes('column_created')
  @Message('Column created.')
  create(@Id('boardId') boardId: number, @CurrentUser() user: Identity, @Body() input: CreateColumnDto) {
    return this.columns.create(boardId, user.id, input);
  }

  @Patch(':id')
  @Changes('column_updated')
  @Message('Column updated.')
  update(
    @Id('boardId') boardId: number,
    @Id('id') id: number,
    @CurrentUser() user: Identity,
    @Body() input: UpdateColumnDto,
  ) {
    return this.columns.update(boardId, user.id, id, input);
  }

  @Delete(':id')
  @Changes('column_deleted')
  @Message('Column deleted.')
  remove(@Id('boardId') boardId: number, @Id('id') id: number, @CurrentUser() user: Identity) {
    return this.columns.remove(boardId, user.id, id);
  }
}
