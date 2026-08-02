/**
 * Singleton Socket.IO client.
 *
 * Usage:
 *   import { getSocket, disconnectSocket } from '@/lib/socket';
 *   const socket = getSocket();   // returns the same instance on every call
 *   disconnectSocket();           // call on logout / unmount
 */
import { io, Socket } from 'socket.io-client';

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket || !socket.connected) {
    socket = io(BACKEND_URL, {
      // Cookies are sent automatically because the browser includes them
      // in the WebSocket upgrade request when withCredentials=true.
      withCredentials: true,
      transports: ['polling', 'websocket'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1500,
    });

    socket.on('connect', () => {
      console.log('[WS] Connected:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('[WS] Disconnected:', reason);
    });

    socket.on('connect_error', (err) => {
      console.error('[WS] Connection error:', err.message);
    });
  }

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
