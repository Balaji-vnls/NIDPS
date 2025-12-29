import React, { useState } from 'react';
import axios from 'axios';
import './AuthSystem.css';

const AuthSystem = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    fullName: '',
    department: '',
    title: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showResendVerification, setShowResendVerification] = useState(false);
  const [resendEmail, setResendEmail] = useState('');

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setSuccess('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/auth/login', {
        username: formData.username,
        password: formData.password
      });

      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
        onLogin(response.data.user);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Login failed. Please check your credentials.';
      setError(errorMessage);
      
      // Show resend verification option if email not verified
      if (errorMessage.includes('verify your email')) {
        setShowResendVerification(true);
        setResendEmail(formData.username); // Assume username might be email
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validation
    if (!formData.username || !formData.password || !formData.email || !formData.fullName) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('/api/auth/register', {
        username: formData.username,
        password: formData.password,
        email: formData.email,
        profile: {
          fullName: formData.fullName,
          department: formData.department || 'General',
          title: formData.title || 'User'
        }
      });

      if (response.data.success) {
        if (response.data.emailSent) {
          setSuccess(`Registration successful! A verification email has been sent to ${formData.email}. Please check your email and click the verification link to activate your account.`);
          
          // Show email preview link for development
          if (response.data.emailPreview) {
            console.log('📧 Email Preview (Development):', response.data.emailPreview);
            setSuccess(prev => prev + ` [Development: Check console for email preview link]`);
          }
        } else {
          setSuccess('Registration successful! However, email verification could not be sent. Please contact administrator to activate your account.');
        }
        
        setFormData({
          username: '',
          password: '',
          email: '',
          fullName: '',
          department: '',
          title: ''
        });
        
        // Don't auto-switch to login, let user read the verification message
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    {
      username: 'BALAJI_V_N',
      password: '1234567890',
      role: 'Administrator',
      subscription: 'Enterprise',
      description: 'System Administrator with full access'
    },
    {
      username: 'premium_user',
      password: 'premium123',
      role: 'Premium User',
      subscription: 'Premium',
      description: 'Advanced threat intelligence access'
    },
    {
      username: 'counter_attack',
      password: 'counter123',
      role: 'Counter-Attack Team',
      subscription: 'Enterprise',
      description: 'Specialized incident response access'
    },
    {
      username: 'basic_user',
      password: 'basic123',
      role: 'Basic User',
      subscription: 'Basic',
      description: 'Limited dashboard access'
    }
  ];

  const fillDemoAccount = (account) => {
    setFormData({
      ...formData,
      username: account.username,
      password: account.password
    });
  };

  const handleResendVerification = async () => {
    if (!resendEmail) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/auth/resend-verification', {
        email: resendEmail
      });

      if (response.data.success) {
        setSuccess('Verification email sent! Please check your email.');
        setShowResendVerification(false);
        setError('');
        
        // Show email preview link for development
        if (response.data.emailPreview) {
          console.log('📧 Email Preview (Development):', response.data.emailPreview);
        }
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to resend verification email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-system">
        <div className="auth-header">
          <h1>🛡️ NIDPS Security Platform</h1>
          <p>Network Intrusion Detection & Prevention System</p>
        </div>

        <div className="auth-tabs">
          <button 
            className={isLogin ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setIsLogin(true)}
          >
            Sign In
          </button>
          <button 
            className={!isLogin ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setIsLogin(false)}
          >
            Register
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {isLogin ? (
          <form onSubmit={handleLogin} className="auth-form">
            <h2>Sign In to Your Account</h2>
            
            <div className="form-group">
              <label>Username:</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                placeholder="Enter your username"
                required
              />
            </div>

            <div className="form-group">
              <label>Password:</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="auth-btn">
              {loading ? 'Signing In...' : 'Sign In'}
            </button>

            {showResendVerification && (
              <div className="resend-verification">
                <h4>Email Verification Required</h4>
                <p>Please enter your email to resend the verification link:</p>
                <div className="form-group">
                  <input
                    type="email"
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    placeholder="Enter your email address"
                  />
                </div>
                <div className="resend-buttons">
                  <button 
                    type="button" 
                    onClick={handleResendVerification}
                    disabled={loading}
                    className="resend-btn"
                  >
                    {loading ? 'Sending...' : 'Resend Verification Email'}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowResendVerification(false)}
                    className="cancel-btn"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="demo-accounts">
              <h3>Demo Accounts (Click to Fill)</h3>
              <div className="demo-grid">
                {demoAccounts.map((account, index) => (
                  <div 
                    key={index} 
                    className="demo-card"
                    onClick={() => fillDemoAccount(account)}
                  >
                    <div className="demo-username">{account.username}</div>
                    <div className="demo-role">{account.role}</div>
                    <div className={`demo-subscription ${account.subscription.toLowerCase()}`}>
                      {account.subscription}
                    </div>
                    <div className="demo-description">{account.description}</div>
                  </div>
                ))}
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="auth-form">
            <h2>Create New Account</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label>Username *:</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder="Choose a username"
                  required
                />
              </div>
              <div className="form-group">
                <label>Email *:</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="your.email@company.com"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password *:</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Minimum 6 characters"
                required
              />
            </div>

            <div className="form-group">
              <label>Full Name *:</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                placeholder="Your full name"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Department:</label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  placeholder="e.g., Security Operations"
                />
              </div>
              <div className="form-group">
                <label>Job Title:</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Security Analyst"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="auth-btn">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

            <div className="registration-note">
              <p>* Required fields</p>
              <p>New accounts will have basic access. Contact administrator for premium upgrades.</p>
            </div>
          </form>
        )}

        <div className="auth-footer">
          <p>Secure authentication powered by JWT tokens</p>
          <p>© 2025 NIDPS Security Platform</p>
        </div>
      </div>
    </div>
  );
};

export default AuthSystem;