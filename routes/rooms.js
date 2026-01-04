const express = require('express');
const MeetingRoom = require('../models/MeetingRoom');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Get all active meeting rooms
router.get('/', auth, async (req, res) => {
  try {
    const rooms = await MeetingRoom.find({ isActive: true }).sort({ name: 1 });
    res.json(rooms);
  } catch (error) {
    console.error('Error fetching rooms:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get room by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const room = await MeetingRoom.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    res.json(room);
  } catch (error) {
    console.error('Error fetching room:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

