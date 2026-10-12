import { moveTo } from './ordering.js';

describe('moveTo', () => {
  it.each([
    [0, ['c', 'a', 'b']],
    [1, ['a', 'c', 'b']],
    [99, ['a', 'b', 'c']],
    [-3, ['c', 'a', 'b']],
  ])('places the item at %s', (position, expected) => {
    expect(moveTo(['a', 'b', 'c'], 'c', position)).toEqual(expected);
  });

  it('inserts an item that was not in the list', () => {
    expect(moveTo(['a', 'b'], 'z', 1)).toEqual(['a', 'z', 'b']);
  });
});
