import { Injectable } from '@nestjs/common';

export interface Client {
  send: (data: string) => void;
}

interface Watcher {
  userId: string;
  boards: Set<number>;
}

@Injectable()
export class RealtimeHub {
  private readonly watchers = new Map<Client, Watcher>();

  add(client: Client, userId: string) {
    this.watchers.set(client, { userId, boards: new Set() });
  }

  drop(client: Client) {
    this.watchers.delete(client);
  }

  userOf(client: Client) {
    return this.watchers.get(client)?.userId;
  }

  join(client: Client, boardId: number) {
    this.watchers.get(client)?.boards.add(boardId);
  }

  leave(client: Client, boardId: number) {
    this.watchers.get(client)?.boards.delete(boardId);
  }

  changed(boardId: number, action: string, actorId: string) {
    this.publish(boardId, 'board_changed', { boardId, action, actorId });
  }

  removed(boardId: number, userId: string) {
    for (const [client, watcher] of this.watchers) {
      if (watcher.userId !== userId || !watcher.boards.delete(boardId)) continue;
      client.send(JSON.stringify({ event: 'removed', data: { boardId } }));
    }
  }

  private publish(boardId: number, event: string, data: object) {
    const message = JSON.stringify({ event, data });
    for (const [client, watcher] of this.watchers) {
      if (watcher.boards.has(boardId)) client.send(message);
    }
  }
}
