let io = null;

const initSocket = (server) => {
  const { Server } = require('socket.io');
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || (process.env.NODE_ENV === 'production' ? true : 'http://localhost:5173'),
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    // When a user authenticates, they join their private room
    socket.on('join_user_room', (userId) => {
      if (userId) {
        socket.join(`user_${userId}`);
      }
    });

    socket.on('disconnect', () => {
      // Clean disconnect
    });
  });

  return io;
};

const getIO = () => io;

const emitNotificationToUser = (userId, notification) => {
  if (io && userId) {
    io.to(`user_${userId.toString()}`).emit('new_notification', notification);
  }
};

module.exports = {
  initSocket,
  getIO,
  emitNotificationToUser,
};
