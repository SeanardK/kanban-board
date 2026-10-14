import { Controller, Get, Query } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';
import { Message } from '../../shared/http/envelope.js';
import { Id } from '../../shared/http/id.pipe.js';
import { CurrentUser, type Identity } from '../auth/identity.js';
import { ActivityService } from './activity.service.js';

const pageRules = { message: 'Use a page number from 1.' };
const limitRules = { message: 'Use a limit from 1 to 100.' };

export class ActivityQuery {
  @Type(() => Number)
  @Max(100000, pageRules)
  @Min(1, pageRules)
  @IsInt(pageRules)
  page: number = 1;

  @Type(() => Number)
  @Max(100, limitRules)
  @Min(1, limitRules)
  @IsInt(limitRules)
  limit: number = 20;
}

@Controller('boards/:boardId/activity')
export class ActivityController {
  constructor(private readonly activity: ActivityService) {}

  @Get()
  @Message('Activity found.')
  list(@Id('boardId') boardId: number, @CurrentUser() user: Identity, @Query() query: ActivityQuery) {
    return this.activity.list(boardId, user.id, query.page, query.limit);
  }
}
