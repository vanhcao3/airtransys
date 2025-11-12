import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useSelector } from 'react-redux';
import socketService from '../services/socketService';
import type { RootState } from '../stores';

interface SocketContextType {
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  emit: (event: string, data?: any) => void;
  on: (event: string, callback: (data: any) => void) => void;
  off: (event: string) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

interface SocketProviderProps {
  children: ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const { loggedIn } = useSelector((state: RootState) => state.user);

  const [isConnected, setIsConnected] = useState(false);

  const connect = async () => {
    try {
      await socketService.connect();
      setIsConnected(true);
    } catch (error) {
      console.error('Failed to connect socket:', error);
      setIsConnected(false);
    }
  };

  const disconnect = () => {
    socketService.disconnect();
    setIsConnected(false);
  };

  const emit = (event: string, data?: any) => {
    socketService.emit(event, data);
  };

  const on = (event: string, callback: (data: any) => void) => {
    socketService.on(event, callback);
  };

  const off = (event: string) => {
    socketService.off(event);
  };

  // Auto connect khi user đăng nhập
  useEffect(() => {
    if (loggedIn && !isConnected) {
      connect();
    } else if (!loggedIn && isConnected) {
      disconnect();
    }
  }, [loggedIn, isConnected]);

  // Cleanup khi component unmount
  useEffect(() => {
    return () => {
      if (isConnected) {
        disconnect();
      }
    };
  }, []);

  const value: SocketContextType = {
    isConnected,
    connect,
    disconnect,
    emit,
    on,
    off,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

// Custom hook để sử dụng socket context
export const useSocket = (): SocketContextType => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
