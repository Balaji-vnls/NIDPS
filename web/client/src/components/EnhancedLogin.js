import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './EnhancedLogin.css';

const EnhancedLogin = ({ onLogin }) => {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoAccounts, setDemoAccounts] = useState([]);
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);

  useEffect(() => {
    fetchDemoAccounts();
  }, []);

  const fetchDemoAccounts = async () => {
    try {
      const response = await axios.get('/api/auth/demo-accounts');
      setDemoAccounts(response.data.accounts);
    } catch (error) {
      console.error('Failed to fetch demo accounts:', error);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/auth/login', credentials);
      
      if (response.data.success) {
        localStorage.setItem('nidps_token', response.data.token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
        onLogin(response.data.user);
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (account) => {
    setCredentials({ username: account.username, password: account.password });
    setShowDemoAccounts(false);
  };

  const getSubscriptionBadge = (subscription) => {
    const badges = {
      basic: { color: '#6c757d', text: 'Basic' },
      premium: { color: '#ffc107', text: 'Premium' },
      enterprise: { color: '#28a745', text: 'Enterprise' }
    };
    
    const badge = badges[subscription] || badges.basic;
    
    return (
      <span 
        className="subscription-badge" 
        style={{ backgroundColor: badge.color }}
      >
        {badge.text}
      </span>
    );
  };

  return (
    <div className="enhanced-login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo">
            🛡️
          </div>
          <h1>NIDPS Security Platform</h1>
          <p>Network Intrusion Detection & Prevention System</p>
          <div className="security-badges">
            <span className="badge">🔒 Enterprise Security</span>
            <span className="badge">🧠 AI-Powered</span>
            <span className="badge">⚔️ Counter-Attack Ready</span>
          </div>
        </div>

        {error && (
          <div className="error-alert">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={credentials.username}
              onChange={(e) => setCredentials({...credentials, username: e.target.value})}
              placeholder="Enter your username"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={credentials.password}
              onChange={(e) => setCredentials({...credentials, password: e.target.value})}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="login-button">
            {loading ? (
              <>
                <span className="spinner"></span>
                Authenticating...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="demo-section">
          <button 
            onClick={() => setShowDemoAccounts(!showDemoAccounts)}
            className="demo-toggle"
          >
            {showDemoAccounts ? 'Hide' : 'Show'} Demo Accounts
          </button>

          {showDemoAccounts && (
            <div className="demo-accounts">
              <h3>Available Demo Accounts</h3>
              {demoAccounts.map((account, index) => (
                <div key={index} className="demo-account" onClick={() => handleDemoLogin(account)}>
                  <div className="account-info">
                    <div className="account-header">
                      <strong>{account.username}</strong>
                      {getSubscriptionBadge(account.subscription)}
                    </div>
                    <div className="account-role">{account.role}</div>
                    <div className="account-description">{account.description}</div>
                    <div className="account-credentials">
                      Username: <code>{account.username}</code> | 
                      Password: <code>{account.password}</code>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="login-footer">
          <div className="feature-highlights">
            <div className="feature">
              <span className="feature-icon">📊</span>
              <span>Real-time Threat Intelligence</span>
            </div>
            <div className="feature">
              <span className="feature-icon">🔍</span>
              <span>Advanced Malware Analysis</span>
            </div>
            <div className="feature">
              <span className="feature-icon">⚡</span>
              <span>Instant Threat Response</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedLogin;