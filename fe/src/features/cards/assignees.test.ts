import { describe, expect, it } from 'vitest';
import { assigneeChoices } from './assignees';
import type { Card } from './types';

const members = [
  { userId: 'me', name: 'Demo Me' },
  { userId: 'other', name: 'Demo Other' },
];
const card = (createdBy: string, assigneeId: string | null) => ({ createdBy, assigneeId }) as Card;
const values = (choices: ReturnType<typeof assigneeChoices>) => choices.options.map((option) => option.value);

describe('who can be assigned', () => {
  it('lets owner and admin pick anyone', () => {
    for (const role of ['owner', 'admin']) {
      const choices = assigneeChoices(role, card('other', 'other'), 'me', members);
      expect([values(choices), choices.disabled]).toEqual([['', 'me', 'other'], false]);
    }
  });

  it('lets a member take or release only themselves on their own card', () => {
    const choices = assigneeChoices('member', card('me', null), 'me', members);
    expect([values(choices), choices.disabled]).toEqual([['', 'me'], false]);
  });

  it.each([
    ['someone elses card', card('other', null)],
    ['own card held by someone else', card('me', 'other')],
  ])('is read only for a member on %s', (_label, subject) => {
    expect(assigneeChoices('member', subject, 'me', members).disabled).toBe(true);
  });
});
