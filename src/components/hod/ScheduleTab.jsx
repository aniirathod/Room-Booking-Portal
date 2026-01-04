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
      alert('Please select a date');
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
      <h3>Room Schedule</h3>
      <div className="form-group" style={{ maxWidth: '400px', marginBottom: '20px' }}>
        <label htmlFor="schedule-date">Select Date</label>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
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
        <div>Loading schedule...</div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <h4>No bookings for this date</h4>
        </div>
      ) : (
        <div>
          {Object.entries(groupedBookings).map(([roomName, roomBookings]) => (
            <div key={roomName} className="booking-card" style={{ marginBottom: '20px' }}>
              <h4 style={{ color: '#667eea', marginBottom: '15px' }}>{roomName}</h4>
              {roomBookings.map((booking) => (
                <div
                  key={booking._id}
                  style={{
                    padding: '10px',
                    background: '#f8f9fa',
                    borderRadius: '8px',
                    marginBottom: '10px'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <strong>{booking.userId.fullName}</strong> ({booking.userId.department})
                      <br />
                      <small style={{ color: '#666' }}>
                        {booking.startTime} - {booking.endTime}
                      </small>
                    </div>
                    <span className="status-badge status-approved">{booking.status}</span>
                  </div>
                  <div style={{ marginTop: '8px', color: '#666', fontSize: '14px' }}>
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

