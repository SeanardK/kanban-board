export function moveTo<T>(items: T[], item: T, position: number): T[] {
  const rest = items.filter((other) => other !== item);
  const index = Math.min(Math.max(position, 0), rest.length);
  return [...rest.slice(0, index), item, ...rest.slice(index)];
}
