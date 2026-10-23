export interface Activity {
  id: number;
  action: string;
  actorId: string;
  actorName: string;
  details: Record<string, string> | null;
  createdAt: string;
}

export interface Sentence {
  before: string;
  subject?: string;
  after?: string;
}

type Describe = (details: Record<string, string>) => Sentence;

const sentences: Record<string, Describe> = {
  board_created: () => ({ before: 'created the board' }),
  board_updated: () => ({ before: 'updated the board' }),
  invitation_sent: ({ role }) => ({ before: `invited someone as ${role}` }),
  invitation_cancelled: () => ({ before: 'cancelled an invitation' }),
  role_changed: ({ member, role }) => ({ before: 'made', subject: member, after: `${role}` }),
  member_removed: ({ member }) => ({ before: 'removed', subject: member }),
  member_joined: () => ({ before: 'joined the board' }),
  column_created: ({ column }) => ({ before: 'added the column', subject: column }),
  column_updated: ({ column }) => ({ before: 'changed the column', subject: column }),
  column_deleted: ({ column }) => ({ before: 'deleted the column', subject: column }),
  card_created: ({ card, column }) => ({ before: 'added', subject: card, after: `to ${column}` }),
  card_updated: ({ card }) => ({ before: 'edited', subject: card }),
  card_moved: ({ card, to }) => ({ before: 'moved', subject: card, after: `to ${to}` }),
  card_assigned: ({ card, assignee }) => ({ before: 'assigned', subject: card, after: `to ${assignee}` }),
  card_unassigned: ({ card }) => ({ before: 'unassigned', subject: card }),
  card_deleted: ({ card }) => ({ before: 'deleted', subject: card }),
  comment_added: ({ card }) => ({ before: 'commented on', subject: card }),
  comment_deleted: () => ({ before: 'deleted a comment' }),
};

export const describeActivity = (entry: Activity): Sentence =>
  sentences[entry.action]?.(entry.details ?? {}) ?? { before: 'changed the board' };
