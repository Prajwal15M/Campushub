import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/UserDashboard.css';

function UserDashboard({ onLogout }) {
  const navigate = useNavigate();
  const [userData] = useState({
    name: 'John Doe',
    email: 'john@example.com',
    joinDate: 'January 15, 2023',
    status: 'Active'
  });

  const [activities] = useState([
    { id: 1, title: 'Profile Updated', date: '2024-03-28', type: 'profile' },
    { id: 2, title: 'New Comment Posted', date: '2024-03-27', type: 'comment' },
    { id: 3, title: 'Settings Changed', date: '2024-03-26', type: 'settings' },
    { id: 4, title: 'File Uploaded', date: '2024-03-25', type: 'file' }
  ]);

  const [stats] = useState([
    { label: 'Total Posts', value: '24' },
    { label: 'Followers', value: '156' },
    { label: 'Following', value: '89' },
    { label: 'Likes Received', value: '542' }
  ]);

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <div className="user-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <h1>User Dashboard</h1>
          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="dashboard-container">
        {/* Welcome Section */}
        <section className="welcome-section">
          <div className="welcome-card">
            <h2>Welcome, {userData.name}!</h2>
            <p>Manage your profile and activities</p>
          </div>
        </section>

        {/* Stats Section */}
        <section className="stats-section">
          <h3>Your Statistics</h3>
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-card">
                <p className="stat-label">{stat.label}</p>
                <p className="stat-value">{stat.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* User Info Section */}
        <section className="user-info-section">
          <h3>Profile Information</h3>
          <div className="info-grid">
            <div className="info-card">
              <label>Name</label>
              <p>{userData.name}</p>
            </div>
            <div className="info-card">
              <label>Email</label>
              <p>{userData.email}</p>
            </div>
            <div className="info-card">
              <label>Join Date</label>
              <p>{userData.joinDate}</p>
            </div>
            <div className="info-card">
              <label>Status</label>
              <p className="status-active">{userData.status}</p>
            </div>
          </div>
        </section>

        {/* Activities Section */}
        <section className="activities-section">
          <h3>Recent Activities</h3>
          <div className="activities-list">
            {activities.map((activity) => (
              <div key={activity.id} className="activity-item">
                <div className="activity-icon">📌</div>
                <div className="activity-content">
                  <p className="activity-title">{activity.title}</p>
                  <p className="activity-date">{activity.date}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="quick-actions-section">
          <h3>Quick Actions</h3>
          <div className="actions-grid">
            <button className="action-button">Edit Profile</button>
            <button className="action-button">View Settings</button>
            <button className="action-button">Download Report</button>
            <button className="action-button">Help & Support</button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default UserDashboard;
