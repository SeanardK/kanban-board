import { describe, expect, it } from 'vitest';
import { describeActivity, type Activity } from './describe';

const entry = (action: string, details: Record<string, string> | null = null) =>
  ({ action, details }) as Activity;

describe('activity sentences', () => {
  it('names the card and where it went', () => {
    expect(describeActivity(entry('card_moved', { card: 'Demo card', from: 'To do', to: 'Done' }))).toEqual({
      before: 'moved',
      subject: 'Demo card',
      after: 'to Done',
    });
  });

  it('still says something for an action it does not know', () => {
    expect(describeActivity(entry('something_new'))).toEqual({ before: 'changed the board' });
  });
});
