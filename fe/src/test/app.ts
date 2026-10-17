import { render } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { createPinia } from 'pinia';
import { vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import App from '@/App.vue';
import { setSession } from '@/lib/session';
import { routes } from '@/router';

export interface Call {
  body: Record<string, unknown> | undefined;
  query: URLSearchParams;
  authorization: string | undefined;
}

export interface Reply {
  status?: number;
  data?: unknown;
  meta?: unknown;
  code?: string;
  message?: string;
  fields?: Record<string, string>;
}

export type Routes = Record<string, (call: Call) => Reply>;

export const account = { id: 'user-citra', email: 'demo-citra@example.test', name: 'Demo Citra' };

export function mockApi(handlers: Routes) {
  const calls: Record<string, Call[]> = {};
  vi.stubGlobal('fetch', async (input: string, init: RequestInit = {}) => {
    const url = new URL(input, 'http://app.test');
    const key = `${init.method ?? 'GET'} ${url.pathname.replace(/^\/api/, '')}`;
    const call: Call = {
      body: init.body ? JSON.parse(String(init.body)) : undefined,
      query: url.searchParams,
      authorization: (init.headers as Record<string, string> | undefined)?.Authorization,
    };
    (calls[key] ??= []).push(call);
    const handler = handlers[key];
    if (!handler) throw new Error(`No route for ${key}`);
    const { status = 200, message = 'ok', ...rest } = handler(call);
    return new Response(JSON.stringify({ message, ...rest }), { status });
  });
  return calls;
}

export function fakeSession() {
  const session = {
    token: vi.fn(async () => 'token-1'),
    login: vi.fn(async () => undefined),
    logout: vi.fn(async () => undefined),
  };
  setSession(session);
  return session;
}

export async function renderApp(path: string, handlers: Routes) {
  const session = fakeSession();
  const calls = mockApi({
    'GET /me': () => ({ data: account }),
    'GET /boards': () => ({ data: [] }),
    ...handlers,
  });
  const router = createRouter({ history: createMemoryHistory(), routes });
  router.push(path);
  await router.isReady();
  const view = render(App, { global: { plugins: [createPinia(), router] } });
  return { ...view, calls, session, router, user: userEvent.setup() };
}
