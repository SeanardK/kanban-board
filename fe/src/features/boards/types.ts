export type Role = 'owner' | 'admin' | 'member';

export interface BoardSummary {
  id: number;
  name: string;
  description: string | null;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface BoardListItem extends BoardSummary {
  columns: { id: number; name: string; cards: number }[];
  members: { userId: string; name: string }[];
}
