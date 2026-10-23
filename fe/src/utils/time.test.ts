import { describe, expect, it } from 'vitest';
import { timeAgo } from './time';

const now = Date.parse('2026-10-10T12:00:00Z');

describe('time ago', () => {
  it.each([
    ['2026-10-10T11:59:40Z', 'just now'],
    ['2026-10-10T11:58:00Z', '2 min ago'],
    ['2026-10-10T09:00:00Z', '3 hr ago'],
    ['2026-10-09T12:00:00Z', 'yesterday'],
    ['2026-10-05T12:00:00Z', '5 days ago'],
  ])('describes %s', (iso, text) => {
    expect(timeAgo(iso, now)).toBe(text);
  });
});
