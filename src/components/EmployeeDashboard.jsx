import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiCall, formatDate } from '../utils/api';
import { useNavigate } from 'react-router-dom';
import RoomsTab from './employee/RoomsTab';
import BookRoomTab from './employee/BookRoomTab';
import MyBookingsTab from './employee/MyBookingsTab';

const EmployeeDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('rooms');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return null;
  }

  return (
    <>
      <nav className="navbar">
        <div className="nav-content">
          <h2>Employee Dashboard</h2>
          <div className="nav-user">
            <span>{user.fullName}</span>
            <button className="btn btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </nav>
      <div className="container">
        <div className="dashboard-tabs">
          <button
            className={`tab-btn ${activeTab === 'rooms' ? 'active' : ''}`}
            onClick={() => setActiveTab('rooms')}
          >
            Available Rooms
          </button>
          <button
            className={`tab-btn ${activeTab === 'book' ? 'active' : ''}`}
            onClick={() => setActiveTab('book')}
          >
            Book Room
          </button>
          <button
            className={`tab-btn ${activeTab === 'my-bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('my-bookings')}
          >
            My Bookings
          </button>
        </div>

        {activeTab === 'rooms' && <RoomsTab />}
        {activeTab === 'book' && <BookRoomTab onBookingSuccess={() => setActiveTab('my-bookings')} />}
        {activeTab === 'my-bookings' && <MyBookingsTab />}
      </div>
    </>
  );
};

export default EmployeeDashboard;

