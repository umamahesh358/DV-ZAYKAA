import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';

import authRoutes from './routes/auth.js';
import chefRoutes from './routes/chef.js';
import customerRoutes from './routes/customer.js';
import adminRoutes from './routes/admin.js';
import orderRoutes from './routes/order.js';
import deliveryRoutes from './routes/delivery.js';
import menuRoutes from './routes/menu.js';
import { initSocket } from './sockets/orderHandler.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', methods: ['GET', 'POST'] }
});

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/chef', chefRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/menu', menuRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'Zaykaa API' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

initSocket(io);

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected');
    httpServer.listen(process.env.PORT || 5000, () => {
      console.log(`Zaykaa server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch(err => { console.error('MongoDB error:', err); process.exit(1); });

export { io };
