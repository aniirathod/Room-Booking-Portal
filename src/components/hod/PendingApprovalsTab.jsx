import React, { useState, useEffect } from 'react';
import { apiCall, formatDate } from '../../utils/api';

const PendingApprovalsTab = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPendingBookings();
  }, []);

  const loadPendingBookings = async () => {
    try {
      const data = await apiCall('/bookings/pending');
      setBookings(data);
    } catch (error) {
      console.error('Error loading pending bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const approveBooking = async (bookingId) => {
    try {
      await apiCall(`/bookings/${bookingId}/approve`, {
        method: 'PATCH'
      });
      loadPendingBookings();
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const rejectBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to reject this booking?')) {
      return;
    }

    try {
      await apiCall(`/bookings/${bookingId}/reject`, {
        method: 'PATCH'
      });
      loadPendingBookings();
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  if (loading) {
    return <div>Loading pending bookings...</div>;
  }

  if (bookings.length === 0) {
    return (
      <div className="empty-state">
        <h4>No pending bookings</h4>
        <p>All requests have been processed</p>
      </div>
    );
  }

  return (
    <div>
      <h3>Pending Booking Requests</h3>
      <div className="bookings-list">
        {bookings.map((booking) => (
          <div key={booking._id} className="booking-card">
            <div className="booking-header">
              <h4>{booking.roomId.name}</h4>
              <span className="status-badge status-pending">{booking.status}</span>
            </div>
            <div className="booking-details">
              <div className="booking-detail">
                <label>Requested By</label>
                <span>{booking.userId.fullName} ({booking.userId.department})</span>
              </div>
              <div className="booking-detail">
                <label>Email</label>
                <span>{booking.userId.email}</span>
              </div>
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
            </div>
            <div className="booking-actions">
              <button
                className="btn btn-success"
                onClick={() => approveBooking(booking._id)}
              >
                Approve
              </button>
              <button
                className="btn btn-danger"
                onClick={() => rejectBooking(booking._id)}
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PendingApprovalsTab;

