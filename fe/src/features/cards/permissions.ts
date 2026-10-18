import type { Card } from './types';

export function mayChangeCard(role: string, card: Card, userId: string): boolean {
  return role !== 'member' || card.createdBy === userId || card.assigneeId === userId;
}
