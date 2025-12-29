import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import AuthSystem from './components/AuthSystem';
import ThreatIntelligence from './components/ThreatIntelligence';
import EmailVerification from './components/EmailVerification';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  const [currentView, setCurrentView] = useState('dashboard');
  const [nidpsStatus, setNidpsStatus] = useState({ isRunning: false });
  const [metrics, setMetrics] = useState({
    packetsProcessed: 0,
    threatsDetected: 0,
    threatsBlocked: 0,
    uptime: 0
  });



  // Logout function
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  // Start/Stop NIDPS
  const toggleNIDPS = async () => {
    try {
      const endpoint = nidpsStatus.isRunning ? '/api/nidps/stop' : '/api/nidps/start';
      await axios.post(endpoint);
      fetchStatus();
    } catch (error) {
      alert('Failed to toggle NIDPS: ' + (error.response?.data?.error || error.message));
    }
  };

  // Fetch status
  const fetchStatus = useCallback(async () => {
    try {
      const response = await axios.get('/api/nidps/status');
      setNidpsStatus(response.data);
      setMetrics(response.data.stats || metrics);
    } catch (error) {
      console.error('Failed to fetch status:', error);
    }
  }, [metrics]);

  // Check for existing token on load
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      axios.get('/api/auth/verify')
        .then(response => setUser(response.data.user))
        .catch(() => {
          localStorage.removeItem('token');
          delete axios.defaults.headers.common['Authorization'];
        });
    }
  }, []);

  // Fetch status periodically when logged in
  useEffect(() => {
    if (user) {
      fetchStatus();
      const interval = setInterval(fetchStatus, 5000);
      return () => clearInterval(interval);
    }
  }, [user, fetchStatus]);

  // Check if this is an email verification page
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('token') && window.location.pathname === '/verify-email') {
    return <EmailVerification />;
  }

  // Login screen
  if (!user) {
    return <AuthSystem onLogin={setUser} />;
  }

  // Enhanced dashboard with navigation
  const renderContent = () => {
    switch (currentView) {
      case 'threats':
        return <ThreatIntelligence user={user} />;
      case 'dashboard':
      default:
        return (
          <main className="dashboard-main">
            <div className="status-section">
              <h2>System Status</h2>
              <div className="status-card">
                <div className={`status-indicator ${nidpsStatus.isRunning ? 'running' : 'stopped'}`}>
                  {nidpsStatus.isRunning ? '🟢 RUNNING' : '🔴 STOPPED'}
                </div>
                <button onClick={toggleNIDPS} className="control-btn">
                  {nidpsStatus.isRunning ? 'Stop NIDPS' : 'Start NIDPS'}
                </button>
              </div>
            </div>

            <div className="metrics-section">
              <h2>Real-time Metrics</h2>
              <div className="metrics-grid">
                <div className="metric-card">
                  <h3>📦 Packets Processed</h3>
                  <div className="metric-value">{metrics.packetsProcessed}</div>
                </div>
                <div className="metric-card">
                  <h3>🚨 Threats Detected</h3>
                  <div className="metric-value">{metrics.threatsDetected}</div>
                </div>
                <div className="metric-card">
                  <h3>🛡️ Threats Blocked</h3>
                  <div className="metric-value">{metrics.threatsBlocked}</div>
                </div>
                <div className="metric-card">
                  <h3>⏱️ Uptime</h3>
                  <div className="metric-value">
                    {Math.floor((nidpsStatus.uptime || 0) / 1000)}s
                  </div>
                </div>
              </div>
            </div>

            <div className="info-section">
              <h2>System Information</h2>
              <div className="info-card">
                <p><strong>NIDPS Core:</strong> {nidpsStatus.isRunning ? 'Active - REAL Network Capture' : 'Inactive'}</p>
                <p><strong>Process ID:</strong> {nidpsStatus.pid || 'N/A'}</p>
                <p><strong>User Role:</strong> {user.role} ({user.subscription})</p>
                <p><strong>Data Source:</strong> Real Network Packets</p>
                <p><strong>Capture Mode:</strong> {nidpsStatus.isRunning ? 'Live Network Interface' : 'Stopped'}</p>
                <p><strong>Last Activity:</strong> {new Date().toLocaleTimeString()}</p>
              </div>
            </div>
          </main>
        );
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>🛡️ NIDPS Security Platform</h1>
        <nav className="main-nav">
          <button 
            onClick={() => setCurrentView('dashboard')} 
            className={currentView === 'dashboard' ? 'nav-btn active' : 'nav-btn'}
          >
            📊 Dashboard
          </button>
          <button 
            onClick={() => setCurrentView('threats')} 
            className={currentView === 'threats' ? 'nav-btn active' : 'nav-btn'}
          >
            🧠 Threat Intelligence
          </button>
        </nav>
        <div className="user-info">
          <div className="user-details">
            <span className="username">Welcome, {user.username}</span>
            <span className={`subscription-badge ${user.subscription}`}>
              {user.subscription.toUpperCase()}
            </span>
            <span className="role-badge">{user.role}</span>
          </div>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      {renderContent()}
    </div>
  );
}

export default App;