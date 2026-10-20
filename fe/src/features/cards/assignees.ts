import { mayChangeCard } from './permissions';
import type { Card } from './types';

interface Person {
  userId: string;
  name: string;
}

export function assigneeChoices(role: string, card: Card, userId: string, members: Person[]) {
  const nobody = { value: '', label: 'Nobody' };
  const option = (person: Person) => ({ value: person.userId, label: person.name });
  const all = [nobody, ...members.map(option)];
  if (role !== 'member') return { options: all, disabled: false };
  const free = card.assigneeId === null || card.assigneeId === userId;
  if (!mayChangeCard(role, card, userId) || !free) return { options: all, disabled: true };
  return {
    options: [nobody, ...members.filter((member) => member.userId === userId).map(option)],
    disabled: false,
  };
}
