import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './EmailVerification.css';

const EmailVerification = () => {
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    const verifyEmail = async () => {
      // Get token from URL parameters
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get('token');

      if (!token) {
        setStatus('error');
        setMessage('Invalid verification link. No token provided.');
        return;
      }

      try {
        const response = await axios.get(`/api/auth/verify-email/${token}`);
        
        if (response.data.success) {
          setStatus('success');
          setMessage(response.data.message);
          setUserInfo(response.data.user);
        }
      } catch (error) {
        setStatus('error');
        setMessage(error.response?.data?.error || 'Email verification failed');
      }
    };

    verifyEmail();
  }, []);

  const handleGoToLogin = () => {
    window.location.href = '/';
  };

  return (
    <div className="verification-container">
      <div className="verification-card">
        {status === 'verifying' && (
          <div className="verification-content">
            <div className="spinner"></div>
            <h2>🔄 Verifying Your Email</h2>
            <p>Please wait while we verify your email address...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="verification-content success">
            <div className="success-icon">✅</div>
            <h2>🎉 Email Verified Successfully!</h2>
            <p>{message}</p>
            
            {userInfo && (
              <div className="user-info">
                <h3>Welcome, {userInfo.username}!</h3>
                <div className="account-details">
                  <p><strong>Email:</strong> {userInfo.email}</p>
                  <p><strong>Role:</strong> {userInfo.role}</p>
                  <p><strong>Subscription:</strong> {userInfo.subscription}</p>
                  <p><strong>Full Name:</strong> {userInfo.profile?.fullName}</p>
                  <p><strong>Department:</strong> {userInfo.profile?.department}</p>
                </div>
              </div>
            )}

            <div className="next-steps">
              <h4>🚀 What's Next?</h4>
              <ul>
                <li>✅ Your account is now active and ready to use</li>
                <li>📊 Access your security dashboard</li>
                <li>🔍 Monitor real-time threat detection</li>
                <li>📧 Contact administrator for premium upgrades</li>
              </ul>
            </div>

            <button onClick={handleGoToLogin} className="login-btn">
              Go to Login
            </button>
          </div>
        )}

        {status === 'error' && (
          <div className="verification-content error">
            <div className="error-icon">❌</div>
            <h2>⚠️ Verification Failed</h2>
            <p>{message}</p>
            
            <div className="error-help">
              <h4>Need Help?</h4>
              <ul>
                <li>Check if the verification link has expired (24 hours)</li>
                <li>Make sure you're using the complete link from your email</li>
                <li>Try requesting a new verification email</li>
                <li>Contact administrator if the problem persists</li>
              </ul>
            </div>

            <div className="error-actions">
              <button onClick={handleGoToLogin} className="login-btn">
                Back to Login
              </button>
            </div>
          </div>
        )}

        <div className="verification-footer">
          <p>© 2025 NIDPS Security Platform</p>
        </div>
      </div>
    </div>
  );
};

export default EmailVerification;