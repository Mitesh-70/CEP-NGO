import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ChatService } from './chat.service';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
    credentials: true,
  },
  // The gateway shares the same HTTP port as the NestJS app (4000).
  // Socket.IO will mount under the /socket.io path automatically.
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly chatService: ChatService,
    private readonly jwtService: JwtService,
  ) {}

  // ── Helpers ──────────────────────────────────────────────────────────────

  /**
   * Extract and verify the JWT from the Socket.IO handshake cookie.
   * Returns the decoded payload or null on failure.
   */
  private verifyHandshake(client: Socket): { userId: string; role: string } | null {
    try {
      // Socket.IO client sends cookies in client.handshake.headers.cookie
      const rawCookie: string = client.handshake.headers.cookie ?? '';
      const match = rawCookie.match(/(?:^|;\s*)access_token=([^;]+)/);
      if (!match) return null;

      const token = decodeURIComponent(match[1]);
      const payload = this.jwtService.verify<{ sub: string; role: string }>(token, {
        secret: process.env.JWT_ACCESS_SECRET,
      });

      return { userId: payload.sub, role: payload.role };
    } catch {
      return null;
    }
  }

  // ── Lifecycle ─────────────────────────────────────────────────────────────

  handleConnection(client: Socket) {
    const user = this.verifyHandshake(client);
    if (!user) {
      // Reject unauthenticated connections
      client.disconnect(true);
      return;
    }

    // Each user joins a private room named after their own userId.
    // Messages are emitted to the recipient's room so only they receive it.
    client.join(user.userId);
    client.data.userId = user.userId;
    client.data.role = user.role;
    console.log(`[WS] ${user.role} ${user.userId} connected`);
  }

  handleDisconnect(client: Socket) {
    console.log(`[WS] ${client.data?.userId ?? 'unknown'} disconnected`);
  }

  // ── Events ────────────────────────────────────────────────────────────────

  /**
   * Client sends: { recipientId: string, content: string }
   * Gateway saves to DB, then pushes `newMessage` to both sender and recipient rooms.
   */
  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { recipientId: string; content: string },
  ) {
    const senderId: string = client.data.userId;
    if (!senderId || !payload?.recipientId || !payload?.content) return;

    const message = await this.chatService.sendMessage(
      senderId,
      payload.recipientId,
      payload.content,
    );

    // Push to recipient so their chat window updates instantly
    this.server.to(payload.recipientId).emit('newMessage', message);

    // Also echo back to the sender's other open tabs / windows
    this.server.to(senderId).emit('newMessage', message);
  }
}
