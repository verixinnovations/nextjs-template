'use client';
import { Socket, io } from 'socket.io-client';

import { CookieStore } from '@/lib/utils/cookies.utils';
import { APP_CONSTANTS } from '@/constants/constant';
import { ENV } from '@/lib/utils/env.utils';

type SocketStatus = 'connected' | 'disconnected';

type SocketConnection = {
  socket: Socket | null;
  status: SocketStatus;
};

/**
 * Single socket for the whole app. Created lazily on first use so importing
 * this module never opens a connection (SSR-safe, and the token is read at
 * connect time, not import time). Components/hooks never import this file
 * directly — subscribe through a hook in `lib/hooks/`, mirroring the
 * service -> hook -> component layering used for HTTP.
 */
const socketConnection: SocketConnection = {
  socket: null,
  status: 'disconnected',
};

export function getSocket(): Socket {
  if (!socketConnection.socket) {
    const token = CookieStore.get(APP_CONSTANTS.ACCESS_TOKEN) ?? '';
    socketConnection.socket = io(ENV.API_URL, {
      reconnectionDelayMax: 10000,
      auth: { token },
      query: { app: APP_CONSTANTS.APP_NAME },
    });
    socketConnection.socket.on('connect', () => {
      socketConnection.status = 'connected';
    });
    socketConnection.socket.on('disconnect', () => {
      socketConnection.status = 'disconnected';
    });
  }
  return socketConnection.socket;
}

export function disconnectSocket() {
  socketConnection.socket?.disconnect();
  socketConnection.socket = null;
  socketConnection.status = 'disconnected';
}
