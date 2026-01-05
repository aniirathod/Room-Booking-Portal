import React, { useState, useEffect } from 'react';
import { apiCall } from '../../utils/api';

const ScheduleTab = () => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSchedule();
  }, []);

  const loadSchedule = async () => {
    if (!date) {
      return;
    }

    setLoading(true);
    try {
      const data = await apiCall(`/bookings/schedule/${date}`);
      setBookings(data);
    } catch (error) {
      console.error('Error loading schedule:', error);
      alert('Error loading schedule: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Group bookings by room
  const groupedBookings = {};
  bookings.forEach((booking) => {
    const roomName = booking.roomId.name;
    if (!groupedBookings[roomName]) {
      groupedBookings[roomName] = [];
    }
    groupedBookings[roomName].push(booking);
  });

  return (
    <div>
      <div className="form-group" style={{ maxWidth: '500px', marginBottom: '24px' }}>
        <label htmlFor="schedule-date">Select Date</label>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <input
            type="date"
            id="schedule-date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            style={{ flex: 1 }}
          />
          <button className="btn btn-primary" onClick={loadSchedule} style={{ width: 'auto' }}>
            Load Schedule
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading schedule...</div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <h4>No bookings for this date</h4>
        </div>
      ) : (
        <div>
          {Object.entries(groupedBookings).map(([roomName, roomBookings]) => (
            <div key={roomName} className="booking-card" style={{ marginBottom: '20px' }}>
              <h4 style={{ marginBottom: '16px', fontWeight: 600 }}>{roomName}</h4>
              {roomBookings.map((booking) => (
                <div
                  key={booking._id}
                  className="card"
                  style={{
                    padding: '16px',
                    marginBottom: '12px',
                    background: 'var(--bg-elevated)'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 500, marginBottom: '4px' }}>
                        {booking.userId.fullName}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {booking.userId.department} • {booking.startTime} - {booking.endTime}
                      </div>
                    </div>
                    <span className="status-badge status-approved">{booking.status}</span>
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '8px' }}>
                    {booking.purpose}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ScheduleTab;
