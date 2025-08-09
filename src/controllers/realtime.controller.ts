import { Request, Response } from 'express';
import { Server, Socket } from 'socket.io';

export function initRealtime(io: Server) {
  io.on('connection', (socket: Socket) => {
    // TODO: Lắng nghe và xử lý các sự kiện WebSocket
    socket.on('send_message', (data) => {
      // TODO: Xử lý gửi tin nhắn thời gian thực
    });
    socket.on('disconnect', () => {
      // TODO: Xử lý khi user disconnect
    });
  });
}
