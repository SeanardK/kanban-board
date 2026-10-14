import { WebSocket } from 'ws';
import { boardWithRoles, type Person } from '../../test/boards.js';
import { addCard, columnsOf } from '../../test/cards.js';
import { startTestApp, type TestApp } from '../../test/harness.js';
import { token } from '../../test/identity.js';

interface Message {
  event: string;
  data: Record<string, unknown>;
}

describe('realtime', () => {
  let app: TestApp;
  let people: Awaited<ReturnType<typeof boardWithRoles>>;
  let url: string;
  let todo: number;
  const sockets: WebSocket[] = [];

  beforeAll(async () => {
    app = await startTestApp();
    await app.app.listen(0, '127.0.0.1');
    url = `${(await app.app.getUrl()).replace('http', 'ws')}/api/realtime`;
    people = await boardWithRoles(app);
    todo = (await columnsOf(app, people.boardId, people.owner))[0]!.id;
  });

  afterEach(() => {
    sockets.splice(0).forEach((socket) => socket.close());
  });

  afterAll(async () => {
    await app.stop();
  });

  async function connect() {
    const socket = new WebSocket(url);
    sockets.push(socket);
    const inbox: Message[] = [];
    const waiting: (() => void)[] = [];
    socket.on('message', (raw) => {
      inbox.push(JSON.parse(String(raw)));
      waiting.splice(0).forEach((wake) => wake());
    });
    const closed = new Promise<number>((resolve) => socket.on('close', resolve));
    await new Promise((resolve) => socket.once('open', resolve));
    const next = async (): Promise<Message> => {
      while (inbox.length === 0) await new Promise<void>((resolve) => waiting.push(resolve));
      return inbox.shift()!;
    };
    const send = (event: string, data: unknown) => socket.send(JSON.stringify({ event, data }));
    return { socket, inbox, next, send, closed };
  }

  async function watcher(who: Person, boardId = people.boardId) {
    const client = await connect();
    client.send('auth', { token: await token(who.id.replace('user-', '')) });
    expect((await client.next()).event).toBe('ready');
    client.send('join', { boardId });
    return { ...client, joined: await client.next() };
  }

  const settle = () => new Promise((resolve) => setTimeout(resolve, 150));

  it('tells watching members about changes, and only successful ones', async () => {
    const member = await watcher(people.member);
    expect(member.joined).toEqual({ event: 'joined', data: { boardId: people.boardId } });

    await app
      .http()
      .post(`/api/boards/${people.boardId}/columns`)
      .set(people.member.headers)
      .send({ name: 'refused' })
      .expect(403);
    await addCard(app, people.boardId, people.owner, todo, 'live');

    expect(await member.next()).toEqual({
      event: 'board_changed',
      data: { boardId: people.boardId, action: 'card_created', actorId: people.owner.id },
    });
    expect(member.inbox).toEqual([]);
  });

  it('does not let an outsider watch', async () => {
    const outsider = await watcher(people.outsider);
    expect(outsider.joined).toEqual({ event: 'error', data: { code: 'ERR_NOT_FOUND' } });
    await addCard(app, people.boardId, people.owner, todo, 'secret');
    await settle();
    expect(outsider.inbox).toEqual([]);
  });

  it.each([
    ['a bad token', 'auth', { token: 'nonsense' }],
    ['joining before signing in', 'join', { boardId: 1 }],
  ])('closes the socket for %s', async (_label, event, data) => {
    const client = await connect();
    client.send(event, data);
    expect(await client.closed).toBe(4401);
  });

  it('closes the socket when the token expires', async () => {
    const client = await connect();
    client.send('auth', { token: await token('owner', { expires: '1s' }) });
    expect((await client.next()).event).toBe('ready');
    expect(await client.closed).toBe(4401);
  });

  it('cuts off a removed member immediately', async () => {
    const member = await watcher(people.member);
    await app
      .http()
      .delete(`/api/boards/${people.boardId}/members/${people.member.id}`)
      .set(people.owner.headers)
      .expect(200);
    expect(await member.next()).toEqual({ event: 'removed', data: { boardId: people.boardId } });

    await addCard(app, people.boardId, people.owner, todo, 'after removal');
    await settle();
    expect(member.inbox).toEqual([]);
  });
});
