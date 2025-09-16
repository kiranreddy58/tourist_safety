import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext({});

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [messages, setMessages] = useState([]);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      // Initialize socket connection
      const newSocket = io(import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:3001', {
        auth: {
          token: localStorage.getItem('authToken')
        }
      });

      // Connection event handlers
      newSocket.on('connect', () => {
        console.log('Connected to server');
        setIsConnected(true);
        // Join user's personal room
        newSocket.emit('join-user-room', user.id);
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
        setIsConnected(false);
      });

      // Alert event handlers
      newSocket.on('emergency-alert', (alertData) => {
        console.log('Emergency alert received:', alertData);
        setAlerts(prev => [alertData, ...prev]);
        
        // Show browser notification if permission granted
        if (Notification.permission === 'granted') {
          new Notification('Emergency Alert', {
            body: alertData.message,
            icon: '/favicon.ico',
            tag: alertData.alertId
          });
        }
      });

      newSocket.on('new-alert', (alertData) => {
        console.log('New alert received:', alertData);
        setAlerts(prev => [alertData, ...prev]);
      });

      newSocket.on('alert-status-updated', (updateData) => {
        console.log('Alert status updated:', updateData);
        setAlerts(prev => 
          prev.map(alert => 
            alert.alertId === updateData.alertId 
              ? { ...alert, status: updateData.status }
              : alert
          )
        );
      });

      // Location event handlers
      newSocket.on('location-updated', (locationData) => {
        console.log('Location updated:', locationData);
      });

      // Chat event handlers
      newSocket.on('chat-message', (messageData) => {
        console.log('Chat message received:', messageData);
        setMessages(prev => [...prev, messageData]);
      });

      setSocket(newSocket);

      // Cleanup on unmount
      return () => {
        newSocket.close();
      };
    } else {
      // Disconnect socket if user logs out
      if (socket) {
        socket.close();
        setSocket(null);
        setIsConnected(false);
      }
    }
  }, [isAuthenticated, user]);

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const sendSOSAlert = (sosData) => {
    if (socket && isConnected) {
      socket.emit('sos-alert', {
        userId: user.id,
        ...sosData
      });
    }
  };

  const updateLocation = (locationData) => {
    if (socket && isConnected) {
      socket.emit('location-update', {
        userId: user.id,
        ...locationData
      });
    }
  };

  const sendChatMessage = (message) => {
    if (socket && isConnected) {
      socket.emit('chat-message', {
        userId: user.id,
        userName: user.name,
        message,
        timestamp: new Date()
      });
    }
  };

  const clearAlerts = () => {
    setAlerts([]);
  };

  const clearMessages = () => {
    setMessages([]);
  };

  const value = {
    socket,
    isConnected,
    alerts,
    messages,
    sendSOSAlert,
    updateLocation,
    sendChatMessage,
    clearAlerts,
    clearMessages,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export default SocketContext;
