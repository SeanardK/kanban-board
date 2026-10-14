import { Body, Controller, Delete, Patch, Post, Put } from '@nestjs/common';
import { Changes } from '../realtime/changes.js';
import { Message } from '../../shared/http/envelope.js';
import { Id } from '../../shared/http/id.pipe.js';
import { CurrentUser, type Identity } from '../auth/identity.js';
import { CreateCardDto, MoveCardDto, UpdateCardDto } from './card.dto.js';
import { CardsService } from './cards.service.js';

@Controller('boards/:boardId/cards')
export class CardsController {
  constructor(private readonly cards: CardsService) {}

  @Post()
  @Changes('card_created')
  @Message('Card created.')
  create(@Id('boardId') boardId: number, @CurrentUser() user: Identity, @Body() input: CreateCardDto) {
    return this.cards.create(boardId, user.id, input);
  }

  @Patch(':id')
  @Changes('card_updated')
  @Message('Card updated.')
  update(
    @Id('boardId') boardId: number,
    @Id('id') id: number,
    @CurrentUser() user: Identity,
    @Body() input: UpdateCardDto,
  ) {
    return this.cards.update(boardId, user.id, id, input);
  }

  @Put(':id/position')
  @Changes('card_moved')
  @Message('Card moved.')
  move(
    @Id('boardId') boardId: number,
    @Id('id') id: number,
    @CurrentUser() user: Identity,
    @Body() input: MoveCardDto,
  ) {
    return this.cards.move(boardId, user.id, id, input);
  }

  @Delete(':id')
  @Changes('card_deleted')
  @Message('Card deleted.')
  remove(@Id('boardId') boardId: number, @Id('id') id: number, @CurrentUser() user: Identity) {
    return this.cards.remove(boardId, user.id, id);
  }
}
