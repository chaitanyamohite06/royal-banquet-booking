const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const { branchId } = req.query;
    
    let bookings;
    if (branchId) {
      // Filter bookings by specific branchId
      bookings = await prisma.booking.findMany({
        where: { branchId: branchId },
        include: { branch: true, hall: true, event: true, user: true }
      });
    } else {
      // Return all bookings if no branchId specified
      bookings = await prisma.booking.findMany({
        include: { branch: true, hall: true, event: true, user: true }
      });
    }
    
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      branchId,
      hallId,
      eventId,
      userId,
      date,
      startTime,
      endTime,
      guestCount,
      totalPrice,
      paymentMethod,
      paymentStatus,
      specialReq,
      customerName,
      customerPhone,
      customerEmail,
      isOffline
    } = req.body;

    // Validate required fields (hallId is optional, will be created if needed)
    if (!branchId || !eventId || !userId || !date || !startTime || !endTime || !guestCount || !totalPrice || !paymentMethod || !customerName || !customerPhone || !customerEmail) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Create or get a default hall for the branch if no hallId provided
    let finalHallId = hallId;
    if (!finalHallId || finalHallId === 'default-hall') {
      // Try to find an existing hall for this branch
      const existingHall = await prisma.hall.findFirst({
        where: { branchId }
      });
      
      if (existingHall) {
        finalHallId = existingHall.id;
      } else {
        // Create a default hall for this branch
        const branch = await prisma.branch.findUnique({
          where: { id: branchId }
        });
        
        if (branch) {
          const defaultHall = await prisma.hall.create({
            data: {
              name: `${branch.name} Main Hall`,
              capacity: branch.capacity || 500,
              branchId
            }
          });
          finalHallId = defaultHall.id;
        } else {
          return res.status(400).json({ error: 'Invalid branch ID' });
        }
      }
    }

    const bookingData = {
      branchId,
      hallId: finalHallId,
      eventId,
      userId,
      date: new Date(date),
      startTime,
      endTime,
      guestCount: parseInt(guestCount),
      totalPrice: parseFloat(totalPrice),
      paymentMethod,
      paymentStatus: paymentStatus || 'PENDING',
      specialReq,
      customerName,
      customerPhone,
      customerEmail,
      isOffline: isOffline || false
    };

    const booking = await prisma.booking.create({
      data: bookingData,
      include: { branch: true, hall: true, event: true, user: true }
    });
    res.json(booking);
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({ error: error.message });
  }
});

router.post('/offline', async (req, res) => {
  try {
    const {
      branchId,
      customerName,
      phone,
      email,
      eventType,
      date,
      guestCount,
      totalPrice,
      startTime = '09:00',
      endTime = '23:00'
    } = req.body;

    // Validate required fields
    if (!branchId || !customerName || !phone || !email || !eventType || !date || !guestCount || !totalPrice) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Get or create a default hall for the branch
    let hall = await prisma.hall.findFirst({
      where: { branchId }
    });

    if (!hall) {
      // Create a default hall for this branch
      const branch = await prisma.branch.findUnique({
        where: { id: branchId }
      });
      
      if (!branch) {
        return res.status(400).json({ error: 'Invalid branch ID' });
      }

      hall = await prisma.hall.create({
        data: {
          name: `${branch.name} Main Hall`,
          capacity: branch.capacity || 500,
          branchId
        }
      });
    }

    // Get event type
    let event = await prisma.event.findFirst({
      where: { type: eventType }
    });

    if (!event) {
      // Create event type if it doesn't exist
      event = await prisma.event.create({
        data: { type: eventType, basePrice: 25000 }
      });
    }

    // Get branch manager user for offline bookings
    const branchManager = await prisma.user.findFirst({
      where: { 
        branchId: branchId,
        role: 'BRANCH_MANAGER'
      }
    });

    // Create the booking
    const booking = await prisma.booking.create({
      data: {
        branchId,
        hallId: hall.id,
        eventId: event.id,
        userId: branchManager?.id || null,
        date: new Date(date),
        startTime,
        endTime,
        guestCount: parseInt(guestCount),
        totalPrice: parseFloat(totalPrice),
        paymentMethod: 'OFFLINE',
        paymentStatus: 'PAID',
        customerName,
        customerPhone: phone,
        customerEmail: email,
        isOffline: true,
        status: 'CONFIRMED' // Offline bookings are automatically confirmed
      },
      include: { branch: true, hall: true, event: true, user: true }
    });

    res.json(booking);
  } catch (error) {
    console.error('Offline booking creation error:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/availability/:branchId/:date', async (req, res) => {
  try {
    const { branchId, date } = req.params;
    const bookings = await prisma.booking.findMany({
      where: {
        branchId: branchId,
        date: new Date(date),
        status: { in: ['PENDING', 'CONFIRMED'] }
      }
    });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    console.log('Status update request:', {
      bookingId: req.params.id,
      status,
      body: req.body
    });
    
    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }
    
    if (!['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    
    const booking = await prisma.booking.update({
      where: { id: req.params.id },
      data: { status },
      include: { branch: true, hall: true, event: true, user: true }
    });
    
    console.log('Booking updated successfully:', booking.id, 'to', booking.status);
    res.json(booking);
  } catch (error) {
    console.error('Booking status update error:', error);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    
    // Only allow updating status field for now
    const updateData = {};
    if (status) {
      updateData.status = status;
    }
    
    const booking = await prisma.booking.update({
      where: { id: req.params.id },
      data: updateData,
      include: { branch: true, hall: true, event: true, user: true }
    });
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
