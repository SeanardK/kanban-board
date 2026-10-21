export interface MemberEntry {
  userId: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'member';
}

export interface Invitation {
  id: number;
  email: string;
  role: 'admin' | 'member';
}

export const roleOptions = [
  { value: 'member', label: 'member' },
  { value: 'admin', label: 'admin' },
];
