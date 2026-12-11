import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

/**
 * Connects to the same-origin Socket.IO server and listens for real-time note events.
 * Properly cleans up all listeners and socket connection on unmount.
 */
export const useSocket = ({ onNoteCreated, onNoteUpdated, onNoteDeleted }) => {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket = io({
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('noteCreated', onNoteCreated);
    socket.on('noteUpdated', onNoteUpdated);
    socket.on('noteDeleted', onNoteDeleted);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('noteCreated', onNoteCreated);
      socket.off('noteUpdated', onNoteUpdated);
      socket.off('noteDeleted', onNoteDeleted);
      socket.disconnect();
    };
  }, [onNoteCreated, onNoteUpdated, onNoteDeleted]);

  return { isConnected };
};
