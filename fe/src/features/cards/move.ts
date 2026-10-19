export interface Placement {
  columnId: number;
  position: number;
}

interface Lane {
  id: number;
  name: string;
  cards: { id: number }[];
}

export interface MoveOption extends Placement {
  value: string;
  label: string;
}

export function moveOptions(columns: Lane[], cardId: number): MoveOption[] {
  const current = columns.find((column) => column.cards.some((card) => card.id === cardId));
  if (!current) return [];
  const index = current.cards.findIndex((card) => card.id === cardId);
  const option = (label: string, columnId: number, position: number) => ({
    value: `${columnId}:${position}`,
    label,
    columnId,
    position,
  });
  return [
    ...(index > 0 ? [option('Up', current.id, index - 1)] : []),
    ...(index < current.cards.length - 1 ? [option('Down', current.id, index + 1)] : []),
    ...columns
      .filter((column) => column !== current)
      .map((column) => option(`To ${column.name}`, column.id, column.cards.length)),
  ];
}
