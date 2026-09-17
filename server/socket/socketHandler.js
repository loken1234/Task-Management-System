const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // User joins their personal room (for direct notifications)
    socket.on('join_user', (userId) => {
      socket.join(userId);
      console.log(`👤 User ${userId} joined personal room`);
    });

    // User joins a project room
    socket.on('join_project', (projectId) => {
      socket.join(projectId);
      console.log(`📁 Socket ${socket.id} joined project room: ${projectId}`);
    });

    // User leaves a project room
    socket.on('leave_project', (projectId) => {
      socket.leave(projectId);
      console.log(`👋 Socket ${socket.id} left project room: ${projectId}`);
    });

    socket.on('disconnect', () => {
      console.log(`❌ Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = socketHandler;
