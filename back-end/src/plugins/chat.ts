import fp from 'fastify-plugin';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { FastifyInstance, FastifyRegister, FastifyRequest } from 'fastify';

type JwtPayload = { id: string };
type UserID = string;

const onlineUsers = new Map<UserID, string>();

export default fp(async (fastify: FastifyInstance) => {
  const io = new Server(fastify.server, {
    cors: {
      origin: '*',
    },
    pingInterval: 25000,
    pingTimeout: 5000,
});

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('JWT token required'));

    try {
      const decoded = jwt.verify(token, process.env.JWTsecret!) as JwtPayload;
      (socket as any).userId = decoded.id;
      next();
    } catch (err) {
      return next(new Error('Invalid JWT token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = (socket as any).userId;
    if (!userId) {
      socket.disconnect();
      return;
    }
    
    const userIdStr = userId.toString();
    console.log(`🟢 Kullanıcı bağlandı: ${userIdStr} (Socket: ${socket.id})`);
    
    onlineUsers.set(userIdStr, socket.id);
    socket.broadcast.emit('user-online', userIdStr);
    
    socket.on('private_message', ({ toUserId, content }) => {
      console.log("Gönderen:", userId);
      console.log("Alan:", toUserId);
      console.log("İçerik:", content);

      let toSocketId: string | undefined;

      onlineUsers.forEach((socketId, userKey) => {
        console.log(userKey);
        console.log(socketId);
        if (userKey === toUserId.toString()) {
          toSocketId = socketId;
        }
      });

      console.log("Bulunan Socket ID:", toSocketId);

      if (toSocketId) {
        io.to(toSocketId).emit('private_message', {
          fromUserId: userId,
          content,
        });
      }
    });


    socket.on('game_invite', ({ toUserId }) => {
      const toSocketId = onlineUsers.get(toUserId.toString());
      if (toSocketId) {
        io.to(toSocketId).emit('game_invite', { fromUserId: userId });
      }
    });

    socket.on('accept_invite', ({ toUserId }) => {
      const toSocketId = onlineUsers.get(toUserId.toString());
      if (toSocketId) {
        io.to(toSocketId).emit('invite_accepted', { byUserId: userId });
      }
    });

    socket.on('game_waiting', ({ toUserId, fromUsername }) => {
      const userIdStr = userId.toString();
      const toSocketId = onlineUsers.get(toUserId.toString());
      
      console.log(`🎮 ${fromUsername} (${userIdStr}) ${toUserId} ile maç oynamak istiyor`);
      
      if (toSocketId) {
        io.to(toSocketId).emit('game_notification', { 
          fromUserId: userIdStr,
          fromUsername: fromUsername,
          message: `${fromUsername} maça girmek istiyor`
        });
        console.log(`📤 Bildirim gönderildi: ${toUserId} -> ${fromUsername} maça girmek istiyor`);
      } else {
        console.log(`❌ ${toUserId} offline, bildirim gönderilemedi`);
      }
    });

    socket.on('join_friend_game', ({ toUserId }) => {
      const userIdStr = userId.toString();
      const toSocketId = onlineUsers.get(toUserId.toString());
      
      console.log(`🎮 ${userIdStr} arkadaşının maçına katılıyor: ${toUserId}`);
      
      if (toSocketId) {
        io.to(toSocketId).emit('friend_joined_game', { 
          friendId: userIdStr 
        });
        
        socket.emit('friend_joined_game', { 
          friendId: toUserId 
        });
        
        console.log(`🚀 Maç başlatıldı: ${userIdStr} vs ${toUserId}`);
      }
    });

    socket.on('disconnect', () => {
        const userIdStr = userId.toString();
        console.log(`🔴 Kullanıcı bağlantısı kesildi: ${userIdStr} (Socket: ${socket.id})`);
        
        onlineUsers.delete(userIdStr);
        socket.broadcast.emit('user-offline', userIdStr);
        
        console.log(`📊 Online kullanıcılar: ${Array.from(onlineUsers.keys()).join(', ')}`);
    });
  });

  fastify.get('/api/online-users', async (request, reply) => {
    const token = request.headers.authorization?.split(' ')[1];
    if (!token) return reply.code(401).send({ error: 'No token' });

    try {
      jwt.verify(token, process.env.JWTsecret!);
    } catch {
      return reply.code(401).send({ error: 'Invalid token' });
    }

    return { users: Array.from(onlineUsers.keys()) };
  });

  fastify.get('/api/is-online/:id', async (request : FastifyRequest<{ Params: { id: string } }>, reply) => {
    const token = request.headers.authorization?.split(' ')[1];
    if (!token) return reply.code(401).send({ error: 'No token' });

    try {
      jwt.verify(token, process.env.JWTsecret!);
    } catch {
      return reply.code(401).send({ error: 'Invalid token' });
    }

    const userId = request.params.id;
    const isOnline = onlineUsers.has(userId.toString());
    return { userId, isOnline };
  });

  fastify.get('/api/socket-id/:id', async (request : FastifyRequest<{ Params: { id: string } }>, reply) => {
    const token = request.headers.authorization?.split(' ')[1];
    if (!token) return reply.code(401).send({ error: 'No token' });

    try {
      jwt.verify(token, process.env.JWTsecret!);
    } catch {
      return reply.code(401).send({ error: 'Invalid token' });
    }

    const userId = request.params.id;
    return { socketId: onlineUsers.get(userId.toString()) };
  });

  fastify.decorate('io', io);
});
