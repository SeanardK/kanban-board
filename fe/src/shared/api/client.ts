import { useSessionClient } from '@/lib/session';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

export interface Envelope<T> {
  data: T;
  meta?: Record<string, number>;
}

interface Options {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
}

export async function request<T>(path: string, options: Options = {}): Promise<Envelope<T>> {
  const session = useSessionClient();
  const token = await session.token();
  let response: Response;
  let payload: Envelope<T> & { message?: string; code?: string; fields?: Record<string, string> };
  try {
    response = await fetch(`/api${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: AbortSignal.timeout(15_000),
    });
    payload = await response.json();
  } catch {
    throw new ApiError(0, 'ERR_NETWORK', 'Cannot reach the server. Check your connection and try again.');
  }
  if (response.status === 401) await session.login();
  if (!response.ok) {
    throw new ApiError(response.status, payload.code ?? 'ERR_INTERNAL', payload.message ?? '', payload.fields);
  }
  return payload;
}

export const messageOf = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Something went wrong.';
