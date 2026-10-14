import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Changes } from '../realtime/changes.js';
import { Message } from '../../shared/http/envelope.js';
import { Id } from '../../shared/http/id.pipe.js';
import { CurrentUser, type Identity } from '../auth/identity.js';
import { ChangeRoleDto, InviteDto } from './member.dto.js';
import { MembersService } from './members.service.js';

@Controller('boards/:boardId')
export class MembersController {
  constructor(private readonly members: MembersService) {}

  @Get('members')
  @Message('Members found.')
  list(@Id('boardId') boardId: number, @CurrentUser() user: Identity) {
    return this.members.list(boardId, user.id);
  }

  @Post('invitations')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Changes('invitation_sent')
  @Message('Invitation sent.')
  invite(@Id('boardId') boardId: number, @CurrentUser() user: Identity, @Body() input: InviteDto) {
    return this.members.invite(boardId, user, input);
  }

  @Delete('invitations/:id')
  @Changes('invitation_cancelled')
  @Message('Invitation cancelled.')
  cancel(@Id('boardId') boardId: number, @Id('id') id: number, @CurrentUser() user: Identity) {
    return this.members.cancel(boardId, user.id, id);
  }

  @Patch('members/:userId')
  @Changes('role_changed')
  @Message('Role changed.')
  changeRole(
    @Id('boardId') boardId: number,
    @Param('userId') targetId: string,
    @CurrentUser() user: Identity,
    @Body() input: ChangeRoleDto,
  ) {
    return this.members.changeRole(boardId, user.id, targetId, input);
  }

  @Delete('members/:userId')
  @Changes('member_removed')
  @Message('Member removed.')
  remove(
    @Id('boardId') boardId: number,
    @Param('userId') targetId: string,
    @CurrentUser() user: Identity,
  ) {
    return this.members.remove(boardId, user.id, targetId);
  }
}
