import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import PendingApprovalsTab from './hod/PendingApprovalsTab';
import ScheduleTab from './hod/ScheduleTab';

const HODDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('pending');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return null;
  }

  const tabs = [
    { id: 'pending', label: 'Pending Approvals' },
    { id: 'schedule', label: 'Room Schedule' }
  ];

  return (
    <div className="main-layout">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} tabs={tabs} />
      <div className="main-content">
        <div className="page-header">
          <h1>HOD Dashboard</h1>
          <p>Review and manage meeting room bookings</p>
        </div>

        {activeTab === 'pending' && <PendingApprovalsTab />}
        {activeTab === 'schedule' && <ScheduleTab />}
      </div>
    </div>
  );
};

export default HODDashboard;
