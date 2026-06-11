import { useEffect, useRef, useCallback, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const useSocket = (token) => {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!token) return;
    const socket = io(SOCKET_URL, { auth: { token }, transports: ['websocket'] });
    socketRef.current = socket;

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));

    return () => { socket.disconnect(); };
  }, [token]);

  const sendMessage = useCallback((data) => {
    socketRef.current?.emit('send_message', data);
  }, []);

  const sendTyping = useCallback((data) => {
    socketRef.current?.emit('typing', data);
  }, []);

  const onMessage = useCallback((handler) => {
    socketRef.current?.on('new_message', handler);
    return () => socketRef.current?.off('new_message', handler);
  }, []);

  const onTyping = useCallback((handler) => {
    socketRef.current?.on('user_typing', handler);
    return () => socketRef.current?.off('user_typing', handler);
  }, []);

  const onNotification = useCallback((handler) => {
    socketRef.current?.on('notification', handler);
    return () => socketRef.current?.off('notification', handler);
  }, []);

  return {
    socket: socketRef.current,
    isConnected,
    sendMessage,
    sendTyping,
    onMessage,
    onTyping,
    onNotification
  };
};
