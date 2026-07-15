import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getChatSocket(accessToken: string): Socket {
  if (socket?.connected) return socket;

  const url = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';
  socket = io(url, {
    auth: { token: accessToken },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
    reconnectionAttempts: 10,
  });

  return socket;
}

export function disconnectChatSocket() {
  socket?.disconnect();
  socket = null;
}
