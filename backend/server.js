const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { PrismaClient } = require('@prisma/client');
const authRoutes = require('./routes/auth');
const branchRoutes = require('./routes/branches');
const bookingRoutes = require('./routes/bookings');
const eventRoutes = require('./routes/events');
const userRoutes = require('./routes/users');
const availabilityRoutes = require('./routes/availability');
const uploadRoutes = require('./routes/upload');

dotenv.config();
const app = express();
const prisma = new PrismaClient();

// Middleware to pass database connection to routes
app.use((req, res, next) => {
  req.db = prisma;
  next();
});

app.use(cors({ origin: process.env.ALLOWED_ORIGINS }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/bookings/availability', availabilityRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/users', userRoutes);
app.use('/api/upload', uploadRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Royal Banquet API is running' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🏰 Royal Banquet API running on port ${PORT}`);
  console.log(`📧 Email configured for: ${process.env.EMAIL_USER}`);
});
