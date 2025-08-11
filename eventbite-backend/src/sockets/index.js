import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { verifyJwt } from '../utils/jwt.js';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';

export function createSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: env.socketCorsOrigin, methods: ['GET', 'POST', 'PATCH'] },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers['authorization']?.replace('Bearer ', '') || null;
      if (!token) return next(new Error('Unauthorized'));
      const decoded = verifyJwt(token);
      socket.user = { id: decoded.sub || decoded.id, role: decoded.role };
      return next();
    } catch (err) {
      return next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const userId = String(socket.user.id);
    socket.join(userId);

    socket.on('chat:send', async (payload) => {
      try {
        const { to, body } = payload || {};
        if (!to || !body) return;
        let convo = await Conversation.findOne({ participants: { $all: [userId, to] } });
        if (!convo) convo = await Conversation.create({ participants: [userId, to] });
        const message = await Message.create({ conversation: convo._id, sender: userId, receiver: to, body });
        convo.lastMessageAt = new Date();
        await convo.save();
        io.to(String(to)).emit('chat:message', { conversationId: String(convo._id), message });
        socket.emit('chat:delivered', { conversationId: String(convo._id), messageId: String(message._id) });
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('socket chat:send error', err);
      }
    });

    socket.on('disconnect', () => {
      // noop
    });
  });

  return io;
}