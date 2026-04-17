export const initSocket = (io) => {
  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id);

    socket.on('join-order', (orderId) => {
      socket.join(`order_${orderId}`);
    });

    socket.on('join-customer', (userId) => {
      socket.join(`customer_${userId}`);
    });

    socket.on('join-chef', (chefId) => {
      socket.join(`chef_${chefId}`);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
    });
  });
};
