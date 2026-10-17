export interface Account {
  id: string;
  email: string;
  name: string;
}

export interface AuthSession {
  token: () => Promise<string>;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

let current: AuthSession | null = null;

export function setSession(session: AuthSession) {
  current = session;
}

export function useSessionClient(): AuthSession {
  if (!current) throw new Error('No session.');
  return current;
}
