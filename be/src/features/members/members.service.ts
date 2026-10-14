import { Injectable, type OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Config } from '../../shared/config/config.js';
import { ApiError } from '../../shared/http/errors.filter.js';
import { Mailer } from '../../shared/mail/mailer.service.js';
import { ActivityService } from '../activity/activity.service.js';
import type { Identity } from '../auth/identity.js';
import { RealtimeHub } from '../realtime/realtime.hub.js';
import { UsersService } from '../users/users.service.js';
import { BoardAccess } from './board-access.service.js';
import { Invitation } from './invitation.entity.js';
import type { ChangeRoleDto, InviteDto } from './member.dto.js';
import { BoardMember, type Role } from './member.entity.js';

export interface MemberView {
  userId: string;
  name: string;
  email: string;
  role: Role;
  joinedAt: Date;
}

const invitationView = ({ id, email, role, createdAt }: Invitation) => ({ id, email, role, createdAt });

const missing = () => new ApiError(404, 'That member was not found.');

@Injectable()
export class MembersService implements OnModuleInit {
  constructor(
    private readonly hub: RealtimeHub,
    private readonly activity: ActivityService,
    private readonly database: DataSource,
    private readonly access: BoardAccess,
    private readonly users: UsersService,
    private readonly mailer: Mailer,
    private readonly config: Config,
  ) {}

  onModuleInit() {
    this.users.onSeen((identity) => this.acceptInvitations(identity));
  }

  members(boardId: number): Promise<MemberView[]> {
    return this.database.query(
      `SELECT m.user_id AS "userId", u.name, u.email, m.role, m.joined_at AS "joinedAt"
       FROM board_members m JOIN users u ON u.id = m.user_id
       WHERE m.board_id = $1 ORDER BY m.joined_at, m.id`,
      [boardId],
    );
  }

  async list(boardId: number, userId: string) {
    const role = await this.access.role(boardId, userId);
    const invitations =
      role === 'owner'
        ? await this.database.manager.find(Invitation, { where: { boardId }, order: { id: 'ASC' } })
        : [];
    return { members: await this.members(boardId), invitations: invitations.map(invitationView) };
  }

  async invite(boardId: number, inviter: Identity, input: InviteDto) {
    await this.access.require(boardId, inviter.id, ['owner']);
    const existing = await this.database.query(
      `SELECT 1 FROM board_members m JOIN users u ON u.id = m.user_id WHERE m.board_id = $1 AND u.email = $2
       UNION ALL SELECT 1 FROM board_invitations WHERE board_id = $1 AND email = $2`,
      [boardId, input.email],
    );
    if (existing.length > 0) throw new ApiError(409, 'That address is already on this board or invited.');
    const invitation = await this.database.manager.save(
      this.database.manager.create(Invitation, { boardId, invitedBy: inviter.id, ...input }),
    );
    const [board] = await this.database.query('SELECT name FROM boards WHERE id = $1', [boardId]);
    await this.mailer.send({
      to: input.email,
      subject: `${inviter.name} invited you to a board`,
      text: [
        `${inviter.name} (${inviter.email}) invited you to the board "${board.name}" as ${input.role}.`,
        '',
        `Sign in with this email address to see it: ${this.config.appUrl}`,
      ].join('\n'),
    });
    await this.activity.record({
      boardId,
      actorId: inviter.id,
      action: 'invitation_sent',
      details: { role: input.role },
    });
    return invitationView(invitation);
  }

  async cancel(boardId: number, userId: string, invitationId: number) {
    await this.access.require(boardId, userId, ['owner']);
    const result = await this.database.manager.delete(Invitation, { id: invitationId, boardId });
    if (!result.affected) throw new ApiError(404, 'That invitation was not found.');
  }

  async changeRole(boardId: number, userId: string, targetId: string, input: ChangeRoleDto) {
    await this.access.require(boardId, userId, ['owner']);
    const target = await this.database.manager.findOneBy(BoardMember, { boardId, userId: targetId });
    if (!target) throw missing();
    if (target.role === 'owner') throw new ApiError(403, 'The owner keeps their role.');
    await this.database.manager.update(BoardMember, { id: target.id }, { role: input.role });
    await this.activity.record({
      boardId,
      actorId: userId,
      action: 'role_changed',
      details: { member: await this.nameOf(targetId), role: input.role },
    });
    return (await this.members(boardId)).find((member) => member.userId === targetId);
  }

  async remove(boardId: number, userId: string, targetId: string) {
    const role = await this.access.role(boardId, userId);
    if (role !== 'owner' && userId !== targetId) {
      throw new ApiError(403, 'Only the owner can remove other people.');
    }
    const target = await this.database.manager.findOneBy(BoardMember, { boardId, userId: targetId });
    if (!target) throw missing();
    if (target.role === 'owner') throw new ApiError(403, 'The owner cannot be removed.');
    await this.database.transaction(async (manager) => {
      await manager.query('UPDATE cards SET assigned_to = NULL WHERE board_id = $1 AND assigned_to = $2', [
        boardId,
        targetId,
      ]);
      await manager.delete(BoardMember, { id: target.id });
      await this.activity.record(
        {
          boardId,
          actorId: userId,
          action: 'member_removed',
          details: { member: await this.nameOf(targetId) },
        },
        manager,
      );
    });
    this.hub.removed(boardId, targetId);
  }

  private async nameOf(userId: string): Promise<string> {
    const [user] = await this.database.query('SELECT name FROM users WHERE id = $1', [userId]);
    return user.name;
  }

  private async acceptInvitations(identity: Identity) {
    if (!identity.emailVerified) return;
    const pending = await this.database.manager.findBy(Invitation, { email: identity.email });
    if (pending.length === 0) return;
    await this.database.transaction(async (manager) => {
      for (const invitation of pending) {
        await manager
          .createQueryBuilder()
          .insert()
          .into(BoardMember)
          .values({ boardId: invitation.boardId, userId: identity.id, role: invitation.role })
          .orIgnore()
          .execute();
        await manager.delete(Invitation, { id: invitation.id });
        await this.activity.record(
          { boardId: invitation.boardId, actorId: identity.id, action: 'member_joined' },
          manager,
        );
      }
    });
    for (const { boardId } of pending) this.hub.changed(boardId, 'member_joined', identity.id);
  }
}
