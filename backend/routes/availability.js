const express = require('express')
const { PrismaClient } = require('@prisma/client')
const router = express.Router()
const prisma = new PrismaClient()

// Get availability for a specific branch and date
router.get('/', async (req, res) => {
  try {
    const { branchId, date } = req.query
    
    if (!branchId || !date) {
      return res.status(400).json({ error: 'Branch ID and date are required' })
    }
    
    const bookings = await prisma.booking.findMany({
      where: {
        branchId: branchId,
        date: new Date(date).toISOString()
      }
    })
    
    // Generate all possible time slots (9:00 to 22:30 in 30-min intervals)
    const allSlots = []
    for (let hour = 9; hour <= 22; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        if (hour === 22 && minute > 30) break // Stop at 22:30
        
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
        allSlots.push(timeString)
      }
    }
    
    // Filter out booked slots
    const bookedSlots = bookings.map(booking => booking.startTime)
    const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot))
    
    res.json({
      availableSlots,
      totalSlots: allSlots.length,
      bookedSlots: bookedSlots.length,
      date,
      branchId
    })
    
  } catch (error) {
    console.error('Availability check error:', error)
    res.status(500).json({ error: 'Failed to check availability' })
  }
})

module.exports = router
