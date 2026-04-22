import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminDashboard.css';

function AdminDashboard({ onLogout }) {
  const navigate = useNavigate();
  
  const [adminStats] = useState([
    { label: 'Total Users', value: '1,234', icon: '👥', color: '#3498db' },
    { label: 'Active Sessions', value: '456', icon: '🔒', color: '#2ecc71' },
    { label: 'Pending Tasks', value: '23', icon: '📋', color: '#e74c3c' },
    { label: 'Total Revenue', value: '$45,690', icon: '💰', color: '#f39c12' }
  ]);

  const [users] = useState([
    { id: 1, name: 'John Doe', email: 'john@example.com', status: 'Active', joined: '2023-01-15' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', status: 'Active', joined: '2023-02-20' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', status: 'Inactive', joined: '2023-03-10' },
    { id: 4, name: 'Alice Brown', email: 'alice@example.com', status: 'Active', joined: '2023-04-05' },
    { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', status: 'Active', joined: '2023-05-12' }
  ]);

  const [systemLogs] = useState([
    { id: 1, action: 'User Login', user: 'admin@system.com', timestamp: '2024-03-28 10:30:00' },
    { id: 2, action: 'Database Backup', user: 'System', timestamp: '2024-03-28 09:00:00' },
    { id: 3, action: 'User Registration', user: 'new_user@example.com', timestamp: '2024-03-27 15:45:00' },
    { id: 4, action: 'Settings Updated', user: 'admin@system.com', timestamp: '2024-03-27 14:20:00' }
  ]);

  const [selectedTab, setSelectedTab] = useState('overview');

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="admin-header">
        <div className="header-content">
          <h1>⚙️ Admin Dashboard</h1>
          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="tab-navigation">
        <button
          className={`tab-button ${selectedTab === 'overview' ? 'active' : ''}`}
          onClick={() => setSelectedTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab-button ${selectedTab === 'users' ? 'active' : ''}`}
          onClick={() => setSelectedTab('users')}
        >
          Users
        </button>
        <button
          className={`tab-button ${selectedTab === 'logs' ? 'active' : ''}`}
          onClick={() => setSelectedTab('logs')}
        >
          System Logs
        </button>
      </nav>

      {/* Main Content */}
      <div className="admin-container">
        
        {/* Overview Tab */}
        {selectedTab === 'overview' && (
          <>
            {/* Key Metrics */}
            <section className="metrics-section">
              <h2>Key Metrics</h2>
              <div className="metrics-grid">
                {adminStats.map((stat, index) => (
                  <div key={index} className="metric-card" style={{ borderLeftColor: stat.color }}>
                    <div className="metric-icon">{stat.icon}</div>
                    <div className="metric-content">
                      <p className="metric-label">{stat.label}</p>
                      <p className="metric-value">{stat.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* System Health */}
            <section className="system-health-section">
              <h2>System Health</h2>
              <div className="health-grid">
                <div className="health-card">
                  <p className="health-label">Server Status</p>
                  <p className="health-value" style={{ color: '#2ecc71' }}>✓ Operational</p>
                </div>
                <div className="health-card">
                  <p className="health-label">Database</p>
                  <p className="health-value" style={{ color: '#2ecc71' }}>✓ Connected</p>
                </div>
                <div className="health-card">
                  <p className="health-label">Uptime</p>
                  <p className="health-value">99.9%</p>
                </div>
                <div className="health-card">
                  <p className="health-label">API Response Time</p>
                  <p className="health-value">145ms</p>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Users Tab */}
        {selectedTab === 'users' && (
          <section className="users-section">
            <div className="section-header">
              <h2>User Management</h2>
              <button className="add-user-button">+ Add New User</button>
            </div>
            <div className="table-container">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>#{user.id}</td>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`status-badge status-${user.status.toLowerCase()}`}>
                          {user.status}
                        </span>
                      </td>
                      <td>{user.joined}</td>
                      <td>
                        <button className="action-link">Edit</button>
                        <button className="action-link delete">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* System Logs Tab */}
        {selectedTab === 'logs' && (
          <section className="logs-section">
            <h2>System Logs</h2>
            <div className="logs-container">
              {systemLogs.map((log) => (
                <div key={log.id} className="log-entry">
                  <div className="log-marker"></div>
                  <div className="log-content">
                    <div className="log-header">
                      <p className="log-action">{log.action}</p>
                      <p className="log-timestamp">{log.timestamp}</p>
                    </div>
                    <p className="log-user">by {log.user}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Admin Actions */}
        <section className="admin-actions-section">
          <h2>Admin Actions</h2>
          <div className="actions-grid">
            <button className="admin-action-button">Generate Report</button>
            <button className="admin-action-button">System Settings</button>
            <button className="admin-action-button">Backup Database</button>
            <button className="admin-action-button">Send Notification</button>
            <button className="admin-action-button">View Analytics</button>
            <button className="admin-action-button">Audit Trail</button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AdminDashboard;
