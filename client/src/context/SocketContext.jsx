import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    // Connect to configured backend origin in split cloud deployments, or same-origin/dev port
    const apiUrl = import.meta.env.VITE_API_URL;
    const socketServerUrl =
      import.meta.env.VITE_SOCKET_URL ||
      (apiUrl && apiUrl.startsWith('http') ? apiUrl.replace(/\/api\/?$/, '') : null) ||
      (window.location.port === '5173' ? 'http://localhost:5000' : window.location.origin);
    const newSocket = io(socketServerUrl, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (socket && user && (user.id || user._id)) {
      socket.emit('join_user_room', user.id || user._id);
    }
  }, [socket, user]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  return useContext(SocketContext);
};
