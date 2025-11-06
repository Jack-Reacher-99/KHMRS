import io from 'socket.io-client';
import { useAuthStore } from '../store/authStore';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  connect() {
    if (this.socket?.connected) return;

    const { token, isAuthenticated } = useAuthStore.getState();
    console.log(token, isAuthenticated)

    if (!isAuthenticated || !token) {
      console.warn('Cannot connect to WebSocket: User not authenticated');
      return;
    }

    this.socket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000', {
      auth: {
        token: token
      },
      transports: ['websocket', 'polling']
    });

    this.socket.on('connect', () => {
      console.log('Connected to WebSocket server');
      this.isConnected = true;
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from WebSocket server');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      this.isConnected = false;
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Listen for real-time notifications
  onNotification(callback) {
    if (this.socket) {
      this.socket.on('newNotification', callback);
    }
  }

  // Remove notification listener
  offNotification(callback) {
    if (this.socket) {
      this.socket.off('newNotification', callback);
    }
  }

  // Join a room
  joinRoom(room) {
    if (this.socket) {
      this.socket.emit('joinRoom', room);
    }
  }

  // Leave a room
  leaveRoom(room) {
    if (this.socket) {
      this.socket.emit('leaveRoom', room);
    }
  }

  // Send a message to a room
  emit(event, data) {
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }

  // Listen for custom events
  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  // Remove event listener
  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }
}

export const socketService = new SocketService();
export default socketService;