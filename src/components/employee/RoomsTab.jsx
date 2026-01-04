import React, { useState, useEffect } from 'react';
import { apiCall } from '../../utils/api';

const RoomsTab = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    try {
      const data = await apiCall('/rooms');
      setRooms(data);
    } catch (error) {
      console.error('Error loading rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading rooms...</div>;
  }

  if (rooms.length === 0) {
    return (
      <div className="empty-state">
        <h4>No rooms available</h4>
      </div>
    );
  }

  return (
    <div>
      <h3>Available Meeting Rooms</h3>
      <div className="rooms-grid">
        {rooms.map((room) => (
          <div key={room._id} className="room-card">
            <h4>{room.name}</h4>
            <p>Capacity: {room.capacity} people</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RoomsTab;

