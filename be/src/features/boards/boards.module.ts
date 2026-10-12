import { Module } from '@nestjs/common';
import { CardsModule } from '../cards/cards.module.js';
import { ColumnsModule } from '../columns/columns.module.js';
import { BoardsController } from './boards.controller.js';
import { BoardsService } from './boards.service.js';

@Module({ imports: [ColumnsModule, CardsModule], controllers: [BoardsController], providers: [BoardsService] })
export class BoardsModule {}
