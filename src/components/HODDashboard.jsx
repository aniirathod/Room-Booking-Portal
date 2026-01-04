import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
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

  return (
    <>
      <nav className="navbar">
        <div className="nav-content">
          <h2>HOD Dashboard</h2>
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
            className={`tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => setActiveTab('pending')}
          >
            Pending Approvals
          </button>
          <button
            className={`tab-btn ${activeTab === 'schedule' ? 'active' : ''}`}
            onClick={() => setActiveTab('schedule')}
          >
            Room Schedule
          </button>
        </div>

        {activeTab === 'pending' && <PendingApprovalsTab />}
        {activeTab === 'schedule' && <ScheduleTab />}
      </div>
    </>
  );
};

export default HODDashboard;

