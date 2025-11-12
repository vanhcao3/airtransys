import { useEffect, useCallback } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { useNotification } from '../components/NotificationContext';

// Hook cho Drone Tracking
export const useDroneTracking = (droneId?: string) => {
  const { on, off, emit } = useSocket();
  const { showNotification } = useNotification();

  // Subscribe to drone location updates
  const subscribeToDrone = useCallback((droneId: string) => {
    emit('subscribe_drone', { droneId });
  }, [emit]);

  // Unsubscribe from drone updates
  const unsubscribeFromDrone = useCallback((droneId: string) => {
    emit('unsubscribe_drone', { droneId });
  }, [emit]);

  // Listen to drone location updates
  useEffect(() => {
    const handleDroneUpdate = (data: any) => {
      console.log('Drone location update:', data);
      // Handle drone location update logic here
    };

    const handleDroneStatusChange = (data: any) => {
      console.log('Drone status change:', data);
      showNotification({
        type: 'info',
        message: `Drone ${data.droneId} status changed to ${data.status}`,
      });
    };

    on('drone_location_update', handleDroneUpdate);
    on('drone_status_change', handleDroneStatusChange);

    return () => {
      off('drone_location_update');
      off('drone_status_change');
    };
  }, [on, off, showNotification]);

  return {
    subscribeToDrone,
    unsubscribeFromDrone,
  };
};

// Hook cho Order Updates
export const useOrderUpdates = (orderId?: string) => {
  const { on, off, emit } = useSocket();
  const { showNotification } = useNotification();

  // Subscribe to order updates
  const subscribeToOrder = useCallback((orderId: string) => {
    emit('subscribe_order', { orderId });
  }, [emit]);

  // Unsubscribe from order updates
  const unsubscribeFromOrder = useCallback((orderId: string) => {
    emit('unsubscribe_order', { orderId });
  }, [emit]);

  // Listen to order status updates
  useEffect(() => {
    const handleOrderUpdate = (data: any) => {
      console.log('Order update:', data);
      showNotification({
        type: 'info',
        message: `Order ${data.orderId} status updated to ${data.status}`,
      });
    };

    const handleOrderCreated = (data: any) => {
      console.log('New order created:', data);
      showNotification({
        type: 'success',
        message: `New order ${data.orderId} has been created`,
      });
    };

    const handleOrderCompleted = (data: any) => {
      console.log('Order completed:', data);
      showNotification({
        type: 'success',
        message: `Order ${data.orderId} has been completed successfully`,
      });
    };

    on('order_status_update', handleOrderUpdate);
    on('order_created', handleOrderCreated);
    on('order_completed', handleOrderCompleted);

    return () => {
      off('order_status_update');
      off('order_created');
      off('order_completed');
    };
  }, [on, off, showNotification]);

  return {
    subscribeToOrder,
    unsubscribeFromOrder,
  };
};

// Hook cho Real-time Notifications
export const useRealtimeNotifications = () => {
  const { on, off } = useSocket();
  const { showNotification } = useNotification();

  useEffect(() => {
    const handleSystemNotification = (data: any) => {
      console.log('System notification:', data);
      showNotification({
        type: data.type || 'info',
        message: data.message,
        title: data.title,
      });
    };

    const handleEmergencyAlert = (data: any) => {
      console.log('Emergency alert:', data);
      showNotification({
        type: 'error',
        message: data.message,
        title: 'Emergency Alert',
      });
    };

    const handleDroneAlert = (data: any) => {
      console.log('Drone alert:', data);
      showNotification({
        type: 'warning',
        message: `Drone ${data.droneId}: ${data.message}`,
        title: 'Drone Alert',
      });
    };

    on('system_notification', handleSystemNotification);
    on('emergency_alert', handleEmergencyAlert);
    on('drone_alert', handleDroneAlert);

    return () => {
      off('system_notification');
      off('emergency_alert');
      off('drone_alert');
    };
  }, [on, off, showNotification]);
};

// Hook cho Connection Status
export const useSocketConnection = () => {
  const { isConnected, connect, disconnect } = useSocket();

  const reconnect = useCallback(async () => {
    try {
      await connect();
    } catch (error) {
      console.error('Failed to reconnect:', error);
    }
  }, [connect]);

  return {
    isConnected,
    connect,
    disconnect,
    reconnect,
  };
};
