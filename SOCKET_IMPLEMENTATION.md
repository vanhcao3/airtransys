# Socket.IO Implementation Guide - AirTrans

## Tổng quan

Dự án AirTrans đã được tích hợp Socket.IO để hỗ trợ real-time features như:
- Drone tracking và location updates
- Order status updates
- Real-time notifications
- System alerts

## Cấu trúc Files

```
src/
├── services/
│   └── socketService.ts          # Socket service layer
├── contexts/
│   └── SocketContext.tsx         # React Context cho Socket
├── hooks/
│   └── useSocketEvents.ts        # Custom hooks cho các events
├── components/
│   └── SocketStatus.tsx          # Component hiển thị trạng thái kết nối
```

## Cài đặt

```bash
npm install socket.io-client
```

## Cách sử dụng

### 1. Socket Service

```typescript
import socketService from '../services/socketService';

// Kết nối
await socketService.connect();

// Emit event
socketService.emit('subscribe_drone', { droneId: '123' });

// Listen event
socketService.on('drone_location_update', (data) => {
  console.log('Drone location:', data);
});

// Disconnect
socketService.disconnect();
```

### 2. Socket Context

```typescript
import { useSocket } from '../contexts/SocketContext';

const MyComponent = () => {
  const { isConnected, emit, on, off } = useSocket();
  
  // Sử dụng socket methods
};
```

### 3. Custom Hooks

#### Drone Tracking
```typescript
import { useDroneTracking } from '../hooks/useSocketEvents';

const DroneComponent = () => {
  const { subscribeToDrone, unsubscribeFromDrone } = useDroneTracking('drone-123');
  
  useEffect(() => {
    subscribeToDrone('drone-123');
    return () => unsubscribeFromDrone('drone-123');
  }, []);
};
```

#### Order Updates
```typescript
import { useOrderUpdates } from '../hooks/useSocketEvents';

const OrderComponent = () => {
  const { subscribeToOrder, unsubscribeFromOrder } = useOrderUpdates('order-456');
  
  useEffect(() => {
    subscribeToOrder('order-456');
    return () => unsubscribeFromOrder('order-456');
  }, []);
};
```

#### Real-time Notifications
```typescript
import { useRealtimeNotifications } from '../hooks/useSocketEvents';

const App = () => {
  useRealtimeNotifications(); // Tự động listen các notifications
};
```

## Events được hỗ trợ

### Drone Events
- `subscribe_drone` - Subscribe to drone updates
- `unsubscribe_drone` - Unsubscribe from drone updates
- `drone_location_update` - Drone location changed
- `drone_status_change` - Drone status changed

### Order Events
- `subscribe_order` - Subscribe to order updates
- `unsubscribe_order` - Unsubscribe from order updates
- `order_status_update` - Order status changed
- `order_created` - New order created
- `order_completed` - Order completed

### System Events
- `system_notification` - General system notifications
- `emergency_alert` - Emergency alerts
- `drone_alert` - Drone-specific alerts

## Backend Integration

Để backend có thể emit events, cần implement các endpoints tương ứng:

```javascript
// Backend example (Node.js + Socket.IO)
io.on('connection', (socket) => {
  // Handle drone subscription
  socket.on('subscribe_drone', (data) => {
    socket.join(`drone_${data.droneId}`);
  });
  
  // Handle order subscription
  socket.on('subscribe_order', (data) => {
    socket.join(`order_${data.orderId}`);
  });
  
  // Emit drone location update
  socket.to(`drone_${droneId}`).emit('drone_location_update', {
    droneId,
    location: { lat, lng },
    timestamp: new Date()
  });
});
```

## Configuration

Socket.IO được cấu hình trong `src/services/socketService.ts`:

```typescript
{
  auth: {
    token: token || localStorage.getItem('token')
  },
  transports: ['websocket', 'polling'],
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
}
```

## Error Handling

- Tự động reconnect khi mất kết nối
- Fallback từ WebSocket sang HTTP long polling
- Error notifications cho user
- Connection status indicator

## Best Practices

1. **Cleanup**: Luôn unsubscribe khi component unmount
2. **Error Handling**: Xử lý lỗi kết nối gracefully
3. **Performance**: Chỉ subscribe khi cần thiết
4. **Security**: Sử dụng authentication token
5. **Monitoring**: Log các events quan trọng

## Testing

Để test Socket.IO locally:

1. Start backend server với Socket.IO
2. Update `config.API_URL` trong `src/utils/config.ts`
3. Check connection status trong header
4. Test các events bằng browser console

## Troubleshooting

### Connection Issues
- Kiểm tra backend server có chạy không
- Kiểm tra CORS configuration
- Kiểm tra authentication token

### Events không nhận được
- Kiểm tra event names có đúng không
- Kiểm tra subscription logic
- Kiểm tra backend có emit events không

### Performance Issues
- Giảm số lượng subscriptions
- Implement debouncing cho frequent updates
- Sử dụng room-based subscriptions

