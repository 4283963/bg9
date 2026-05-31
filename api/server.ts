/**
 * local server entry file, for local development
 */
import { Server } from 'socket.io';
import { createServer } from 'http';
import app from './app.js';

/**
 * start server with port
 */
const PORT = process.env.PORT || 3001;

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.set('io', io);

io.on('connection', (socket) => {
  console.log('客户端已连接:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('客户端已断开:', socket.id);
  });
  
  socket.on('gate:manual-open', async (data) => {
    console.log('手动开闸请求:', data);
    io.emit('gate:status-changed', {
      gate: data.gate,
      status: 'opening'
    });
  });
  
  socket.on('exit:confirm-payment', async (data) => {
    console.log('确认收费请求:', data);
  });
});

const server = httpServer.listen(PORT, () => {
  console.log(`Server ready on port ${PORT}`);
  console.log(`WebSocket server ready`);
});

/**
 * close server
 */
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default app;