/**
 * Initializes Socket.IO connection lifecycle and logs connected clients.
 * Real-time note mutations are broadcast from controllers via `io.emit(...)`.
 */
const initSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    socket.on('disconnect', (reason) => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id} (${reason})`);
    });
  });
};

module.exports = initSocket;
