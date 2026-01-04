import React, { useState, useEffect } from 'react';
import { apiCall } from '../../utils/api';

const BookRoomTab = ({ onBookingSuccess }) => {
  const [rooms, setRooms] = useState([]);
  const [formData, setFormData] = useState({
    roomId: '',
    date: '',
    startTime: '',
    durationMinutes: 60,
    purpose: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadRooms();
    // Set today's date as minimum
    const today = new Date().toISOString().split('T')[0];
    setFormData(prev => ({ ...prev, date: today }));
  }, []);

  const loadRooms = async () => {
    try {
      const data = await apiCall('/rooms');
      setRooms(data);
    } catch (error) {
      console.error('Error loading rooms:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'durationMinutes' ? parseInt(value) : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const timeParts = formData.startTime.split(':');
      const formattedTime = `${timeParts[0]}:${timeParts[1]}`;

      await apiCall('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          startTime: formattedTime
        })
      });

      setSuccess('Booking request submitted successfully!');
      
      // Reset form
      setFormData({
        roomId: '',
        date: new Date().toISOString().split('T')[0],
        startTime: '',
        durationMinutes: 60,
        purpose: ''
      });

      // Redirect after delay
      setTimeout(() => {
        if (onBookingSuccess) {
          onBookingSuccess();
        }
      }, 1500);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h3>Book a Meeting Room</h3>
      <form className="booking-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="booking-room">Room</label>
            <select
              id="booking-room"
              name="roomId"
              value={formData.roomId}
              onChange={handleChange}
              required
            >
              <option value="">Select a room</option>
              {rooms.map((room) => (
                <option key={room._id} value={room._id}>
                  {room.name} ({room.capacity} people)
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="booking-date">Date</label>
            <input
              type="date"
              id="booking-date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="booking-start-time">Start Time</label>
            <input
              type="time"
              id="booking-start-time"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="booking-duration">Duration (minutes)</label>
            <input
              type="number"
              id="booking-duration"
              name="durationMinutes"
              value={formData.durationMinutes}
              onChange={handleChange}
              min="15"
              step="15"
              required
            />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="booking-purpose">Purpose</label>
          <textarea
            id="booking-purpose"
            name="purpose"
            value={formData.purpose}
            onChange={handleChange}
            rows="3"
            required
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Submit Booking Request
        </button>
      </form>
      {error && <div className="error-message show">{error}</div>}
      {success && <div className="success-message show">{success}</div>}
    </div>
  );
};

export default BookRoomTab;

