const colors = ['bg-idle', 'bg-warn', 'bg-ok', 'bg-brand'];

export const columnColor = (index: number) => colors[index % colors.length]!;
