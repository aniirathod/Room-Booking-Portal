const express = require('express');
const Booking = require('../models/Booking');
const MeetingRoom = require('../models/MeetingRoom');
const { auth, requireHOD } = require('../middleware/auth');
const router = express.Router();

// Helper function to check time overlap
function timeOverlaps(start1, end1, start2, end2) {
  const [h1, m1] = start1.split(':').map(Number);
  const [h2, m2] = end1.split(':').map(Number);
  const [h3, m3] = start2.split(':').map(Number);
  const [h4, m4] = end2.split(':').map(Number);

  const time1Start = h1 * 60 + m1;
  const time1End = h2 * 60 + m2;
  const time2Start = h3 * 60 + m3;
  const time2End = h4 * 60 + m4;

  return (time1Start < time2End && time1End > time2Start);
}

// Create booking (Employee only, status = PENDING)
router.post('/', auth, async (req, res) => {
  try {
    const { roomId, purpose, date, startTime, durationMinutes } = req.body;

    if (!roomId || !purpose || !date || !startTime || !durationMinutes) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
    }

    // Validate time format
    if (!/^\d{2}:\d{2}$/.test(startTime)) {
      return res.status(400).json({ error: 'Invalid time format. Use HH:mm' });
    }

    // Check if room exists
    const room = await MeetingRoom.findById(roomId);
    if (!room || !room.isActive) {
      return res.status(404).json({ error: 'Room not found or inactive' });
    }

    // Calculate endTime
    const [hours, minutes] = startTime.split(':').map(Number);
    const startMinutes = hours * 60 + minutes;
    const endMinutes = startMinutes + durationMinutes;
    const endHours = Math.floor(endMinutes / 60);
    const endMins = endMinutes % 60;
    const endTime = `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`;

    // Check for overlapping approved bookings
    const existingBookings = await Booking.find({
      roomId,
      date,
      status: 'APPROVED'
    });

    for (const booking of existingBookings) {
      if (timeOverlaps(startTime, endTime, booking.startTime, booking.endTime)) {
        return res.status(400).json({
          error: 'Time slot conflicts with an approved booking',
          conflictingBooking: {
            startTime: booking.startTime,
            endTime: booking.endTime
          }
        });
      }
    }

    // Create booking with PENDING status
    const booking = new Booking({
      userId: req.user._id,
      roomId,
      purpose,
      date,
      startTime,
      endTime,
      durationMinutes,
      status: 'PENDING'
    });

    await booking.save();
    await booking.populate('roomId', 'name capacity');
    await booking.populate('userId', 'fullName email department');

    res.status(201).json(booking);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's bookings
router.get('/my-bookings', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('roomId', 'name capacity')
      .populate('approvedBy', 'fullName')
      .sort({ date: -1, startTime: -1 });
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get pending bookings (HOD only)
router.get('/pending', auth, requireHOD, async (req, res) => {
  try {
    const bookings = await Booking.find({ status: 'PENDING' })
      .populate('userId', 'fullName email department')
      .populate('roomId', 'name capacity')
      .sort({ createdAt: 1 });
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching pending bookings:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Approve booking (HOD only)
router.patch('/:id/approve', auth, requireHOD, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.status !== 'PENDING') {
      return res.status(400).json({ error: 'Booking is not pending' });
    }

    // Check for overlapping approved bookings (excluding current booking)
    const existingBookings = await Booking.find({
      roomId: booking.roomId,
      date: booking.date,
      status: 'APPROVED',
      _id: { $ne: booking._id }
    });

    for (const existingBooking of existingBookings) {
      if (timeOverlaps(booking.startTime, booking.endTime, existingBooking.startTime, existingBooking.endTime)) {
        return res.status(400).json({
          error: 'Cannot approve: Time slot conflicts with an existing approved booking',
          conflictingBooking: {
            startTime: existingBooking.startTime,
            endTime: existingBooking.endTime
          }
        });
      }
    }

    booking.status = 'APPROVED';
    booking.approvedBy = req.user._id;
    await booking.save();

    await booking.populate('roomId', 'name capacity');
    await booking.populate('userId', 'fullName email department');
    await booking.populate('approvedBy', 'fullName');

    res.json(booking);
  } catch (error) {
    console.error('Error approving booking:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Reject booking (HOD only)
router.patch('/:id/reject', auth, requireHOD, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.status !== 'PENDING') {
      return res.status(400).json({ error: 'Booking is not pending' });
    }

    booking.status = 'REJECTED';
    booking.approvedBy = req.user._id;
    await booking.save();

    await booking.populate('roomId', 'name capacity');
    await booking.populate('userId', 'fullName email department');
    await booking.populate('approvedBy', 'fullName');

    res.json(booking);
  } catch (error) {
    console.error('Error rejecting booking:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get room availability for a specific date
router.get('/availability/:roomId/:date', auth, async (req, res) => {
  try {
    const { roomId, date } = req.params;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
    }

    const approvedBookings = await Booking.find({
      roomId,
      date,
      status: 'APPROVED'
    }).sort({ startTime: 1 });

    res.json({
      roomId,
      date,
      bookings: approvedBookings
    });
  } catch (error) {
    console.error('Error fetching availability:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get full schedule for all rooms (HOD only)
router.get('/schedule/:date', auth, requireHOD, async (req, res) => {
  try {
    const { date } = req.params;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
    }

    const bookings = await Booking.find({ date, status: 'APPROVED' })
      .populate('roomId', 'name capacity')
      .populate('userId', 'fullName email department')
      .sort({ 'roomId.name': 1, startTime: 1 });

    res.json(bookings);
  } catch (error) {
    console.error('Error fetching schedule:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

