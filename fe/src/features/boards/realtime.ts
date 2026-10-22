import { useSessionClient } from '@/lib/session';

interface Handlers {
  changed: () => void;
  removed: () => void;
}

const maxDelay = 30_000;

export function watchBoard(boardId: number, handlers: Handlers): () => void {
  const session = useSessionClient();
  const url = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/realtime`;
  let socket: WebSocket | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let attempts = 0;
  let joinedBefore = false;
  let stopped = false;

  const send = (event: string, data: object) => socket?.send(JSON.stringify({ event, data }));

  function retry() {
    if (stopped) return;
    timer = setTimeout(connect, Math.min(1000 * 2 ** attempts++, maxDelay));
  }

  function connect() {
    const current = new WebSocket(url);
    socket = current;
    current.onopen = async () => {
      try {
        const token = await session.token();
        if (socket === current && current.readyState === WebSocket.OPEN) send('auth', { token });
      } catch {
        current.close();
      }
    };
    current.onmessage = ({ data }) => {
      const message = JSON.parse(String(data)) as { event: string; data?: { boardId?: number } };
      if (message.event === 'ready') return send('join', { boardId });
      if (message.event === 'joined') {
        attempts = 0;
        if (joinedBefore) handlers.changed();
        joinedBefore = true;
        return;
      }
      if (message.data?.boardId !== boardId) return;
      if (message.event === 'board_changed') handlers.changed();
      if (message.event === 'removed') handlers.removed();
    };
    current.onclose = retry;
  }

  connect();

  return () => {
    stopped = true;
    clearTimeout(timer);
    socket?.close();
  };
}
