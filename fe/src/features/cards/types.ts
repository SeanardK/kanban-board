export interface Card {
  id: number;
  columnId: number;
  title: string;
  description: string | null;
  position: number;
  assigneeId: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  commentCount: number;
}
