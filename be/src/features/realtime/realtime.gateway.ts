import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
} from '@nestjs/websockets';
import type { WebSocket } from 'ws';
import { TokenVerifier } from '../auth/token-verifier.js';
import { BoardAccess } from '../members/board-access.service.js';
import { RealtimeHub } from './realtime.hub.js';

export const unauthorized = 4401;
const authDeadlineMs = 5000;

const boardIdOf = (data: unknown) => {
  const id = (data as { boardId?: unknown } | null)?.boardId;
  return Number.isInteger(id) && (id as number) > 0 && (id as number) < 1e9 ? (id as number) : null;
};

@WebSocketGateway({ path: '/api/realtime', maxPayload: 8 * 1024 })
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly timers = new Map<WebSocket, NodeJS.Timeout>();

  constructor(
    private readonly verifier: TokenVerifier,
    private readonly access: BoardAccess,
    private readonly hub: RealtimeHub,
  ) {}

  handleConnection(client: WebSocket) {
    this.closeAfter(client, authDeadlineMs);
  }

  handleDisconnect(client: WebSocket) {
    clearTimeout(this.timers.get(client));
    this.timers.delete(client);
    this.hub.drop(client);
  }

  @SubscribeMessage('auth')
  async authenticate(@ConnectedSocket() client: WebSocket, @MessageBody() data: unknown) {
    const token = (data as { token?: unknown } | null)?.token;
    try {
      const identity = await this.verifier.verify(typeof token === 'string' ? token : '');
      this.hub.add(client, identity.id);
      this.closeAfter(client, identity.expiresAt - Date.now());
      return { event: 'ready', data: {} };
    } catch {
      client.close(unauthorized);
      return undefined;
    }
  }

  @SubscribeMessage('join')
  async join(@ConnectedSocket() client: WebSocket, @MessageBody() data: unknown) {
    const userId = this.hub.userOf(client);
    if (!userId) return client.close(unauthorized);
    const boardId = boardIdOf(data);
    try {
      if (!boardId) throw new Error('bad board');
      await this.access.role(boardId, userId);
    } catch {
      return { event: 'error', data: { code: 'ERR_NOT_FOUND' } };
    }
    this.hub.join(client, boardId);
    return { event: 'joined', data: { boardId } };
  }

  @SubscribeMessage('leave')
  leave(@ConnectedSocket() client: WebSocket, @MessageBody() data: unknown) {
    const boardId = boardIdOf(data);
    if (boardId) this.hub.leave(client, boardId);
  }

  private closeAfter(client: WebSocket, delay: number) {
    clearTimeout(this.timers.get(client));
    this.timers.set(
      client,
      setTimeout(() => client.close(unauthorized), Math.max(delay, 0)),
    );
  }
}
