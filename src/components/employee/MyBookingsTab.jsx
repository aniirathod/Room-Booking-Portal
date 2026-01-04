import React, { useState, useEffect } from 'react';
import { apiCall, formatDate } from '../../utils/api';

const MyBookingsTab = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const data = await apiCall('/bookings/my-bookings');
      setBookings(data);
    } catch (error) {
      console.error('Error loading bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading bookings...</div>;
  }

  if (bookings.length === 0) {
    return (
      <div className="empty-state">
        <h4>No bookings yet</h4>
        <p>Book a room to get started</p>
      </div>
    );
  }

  return (
    <div>
      <h3>My Bookings</h3>
      <div className="bookings-list">
        {bookings.map((booking) => (
          <div key={booking._id} className="booking-card">
            <div className="booking-header">
              <h4>{booking.roomId.name}</h4>
              <span className={`status-badge status-${booking.status.toLowerCase()}`}>
                {booking.status}
              </span>
            </div>
            <div className="booking-details">
              <div className="booking-detail">
                <label>Date</label>
                <span>{formatDate(booking.date)}</span>
              </div>
              <div className="booking-detail">
                <label>Time</label>
                <span>{booking.startTime} - {booking.endTime}</span>
              </div>
              <div className="booking-detail">
                <label>Duration</label>
                <span>{booking.durationMinutes} minutes</span>
              </div>
              <div className="booking-detail">
                <label>Purpose</label>
                <span>{booking.purpose}</span>
              </div>
              {booking.approvedBy && (
                <div className="booking-detail">
                  <label>Approved By</label>
                  <span>{booking.approvedBy.fullName}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyBookingsTab;

