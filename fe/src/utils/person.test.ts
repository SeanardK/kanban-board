import { describe, expect, it } from 'vitest';
import { initials, personColor } from './person';

describe('people', () => {
  it.each([
    ['Demo Ana', 'DA'],
    ['  demo  budi santoso ', 'DS'],
    ['eka', 'EK'],
  ])('shortens %s', (name, expected) => {
    expect(initials(name)).toBe(expected);
  });

  it('gives a person the same colour every time', () => {
    expect(personColor('user-1')).toBe(personColor('user-1'));
    expect(personColor('user-1')).toMatch(/^bg-person-[1-6]$/);
  });
});
