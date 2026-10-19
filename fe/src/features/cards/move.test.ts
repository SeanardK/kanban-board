import { describe, expect, it } from 'vitest';
import { moveOptions } from './move';

const columns = [
  { id: 1, name: 'To do', cards: [{ id: 10 }, { id: 11 }, { id: 12 }] },
  { id: 2, name: 'Done', cards: [{ id: 20 }] },
];

describe('keyboard move options', () => {
  it('offers up, down and the end of other columns', () => {
    expect(moveOptions(columns, 11).map(({ label, columnId, position }) => [label, columnId, position])).toEqual([
      ['Up', 1, 0],
      ['Down', 1, 2],
      ['To Done', 2, 1],
    ]);
  });

  it('leaves out directions that do not exist', () => {
    expect(moveOptions(columns, 20).map((option) => option.label)).toEqual(['To To do']);
    expect(moveOptions(columns, 10).map((option) => option.label)).toEqual(['Down', 'To Done']);
    expect(moveOptions(columns, 99)).toEqual([]);
  });
});
