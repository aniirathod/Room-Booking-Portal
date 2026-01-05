import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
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

  const tabs = [
    { id: 'rooms', label: 'Available Rooms' },
    { id: 'book', label: 'Book Room' },
    { id: 'my-bookings', label: 'My Bookings' }
  ];

  return (
    <div className="main-layout">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} tabs={tabs} />
      <div className="main-content">
        <div className="page-header">
          <h1>Employee Dashboard</h1>
          <p>Manage your meeting room bookings</p>
        </div>

        {activeTab === 'rooms' && <RoomsTab />}
        {activeTab === 'book' && <BookRoomTab onBookingSuccess={() => setActiveTab('my-bookings')} />}
        {activeTab === 'my-bookings' && <MyBookingsTab />}
      </div>
    </div>
  );
};

export default EmployeeDashboard;
