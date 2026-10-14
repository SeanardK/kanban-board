import { Activity } from '../../features/activity/activity.entity.js';
import { Board } from '../../features/boards/board.entity.js';
import { Card } from '../../features/cards/card.entity.js';
import { Comment } from '../../features/comments/comment.entity.js';
import { BoardColumn } from '../../features/columns/column.entity.js';
import { Invitation } from '../../features/members/invitation.entity.js';
import { BoardMember } from '../../features/members/member.entity.js';
import { User } from '../../features/users/user.entity.js';

export const entities = [User, Board, BoardMember, Invitation, BoardColumn, Card, Comment, Activity];
