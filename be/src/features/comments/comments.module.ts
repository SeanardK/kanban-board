import { Module } from '@nestjs/common';
import { CardsModule } from '../cards/cards.module.js';
import { CommentsController } from './comments.controller.js';
import { CommentsService } from './comments.service.js';

@Module({ imports: [CardsModule], controllers: [CommentsController], providers: [CommentsService] })
export class CommentsModule {}
