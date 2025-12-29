const express = require('express');
const router = express.Router();
const { User } = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const userModel = new User();

// Enhanced login endpoint
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ 
        error: 'Username and password required',
        code: 'MISSING_CREDENTIALS'
      });
    }
    
    const authResult = await userModel.authenticate(username, password);
    
    res.json({
      success: true,
      ...authResult,
      message: 'Login successful'
    });
  } catch (error) {
    res.status(401).json({ 
      error: error.message,
      code: 'AUTHENTICATION_FAILED'
    });
  }
});

// Verify token endpoint
router.get('/verify', authenticateToken, (req, res) => {
  res.json({ 
    success: true,
    user: req.user 
  });
});

// Get user profile
router.get('/profile', authenticateToken, (req, res) => {
  const user = userModel.getUserById(req.user.userId);
  
  if (!user) {
    return res.status(404).json({ 
      error: 'User not found',
      code: 'USER_NOT_FOUND'
    });
  }
  
  res.json({
    success: true,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      subscription: user.subscription,
      permissions: req.user.permissions,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
      apiKey: user.apiKey
    }
  });
});

// Get subscription info
router.get('/subscription', authenticateToken, (req, res) => {
  const subscriptionFeatures = {
    basic: {
      name: 'Basic',
      features: [
        'Basic threat monitoring',
        'Limited threat history (24 hours)',
        'Basic dashboard access'
      ],
      limits: {
        apiCalls: 100,
        threatHistory: '24 hours',
        exportFormats: ['JSON']
      }
    },
    premium: {
      name: 'Premium',
      features: [
        'Advanced threat analysis',
        'Extended threat history (30 days)',
        'Detailed threat intelligence',
        'Export capabilities',
        'API access'
      ],
      limits: {
        apiCalls: 1000,
        threatHistory: '30 days',
        exportFormats: ['JSON', 'CSV', 'STIX']
      }
    },
    enterprise: {
      name: 'Enterprise',
      features: [
        'Full threat intelligence access',
        'Counter-attack team integration',
        'Unlimited threat history',
        'Advanced analytics',
        'Priority support',
        'Custom integrations'
      ],
      limits: {
        apiCalls: 10000,
        threatHistory: 'Unlimited',
        exportFormats: ['JSON', 'CSV', 'STIX', 'MISP']
      }
    }
  };
  
  res.json({
    success: true,
    current: subscriptionFeatures[req.user.subscription] || subscriptionFeatures.basic,
    available: subscriptionFeatures
  });
});

// Logout endpoint
router.post('/logout', authenticateToken, (req, res) => {
  // In production, you might want to blacklist the token
  res.json({ 
    success: true,
    message: 'Logged out successfully' 
  });
});

// User registration endpoint
router.post('/register', async (req, res) => {
  try {
    const { username, password, email, profile } = req.body;
    
    if (!username || !password || !email) {
      return res.status(400).json({ 
        error: 'Username, password, and email are required',
        code: 'MISSING_REQUIRED_FIELDS'
      });
    }
    
    const newUser = await userModel.registerUser({
      username,
      password,
      email,
      profile
    });

    // Send OTP email
    try {
      const EmailService = require('../services/EmailService');
      const emailService = new EmailService();
      
      const emailResult = await emailService.sendVerificationEmail(
        email, 
        username, 
        newUser.verificationToken
      );

      res.status(201).json({
        success: true,
        user: {
          id: newUser.id,
          username: newUser.username,
          email: newUser.email,
          role: newUser.role,
          subscription: newUser.subscription,
          profile: newUser.profile
        },
        message: 'Registration successful! A 6-digit verification code has been sent to your email.',
        emailSent: true,
        requiresOTP: true,
        emailPreview: emailResult.previewUrl // For development
      });
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      
      res.status(201).json({
        success: true,
        user: {
          id: newUser.id,
          username: newUser.username,
          email: newUser.email,
          role: newUser.role,
          subscription: newUser.subscription,
          profile: newUser.profile
        },
        message: 'Registration successful! However, we could not send the verification code. Please contact administrator.',
        emailSent: false,
        requiresOTP: true,
        warning: 'Email service unavailable'
      });
    }
  } catch (error) {
    res.status(400).json({ 
      error: error.message,
      code: 'REGISTRATION_FAILED'
    });
  }
});

// OTP verification endpoint
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    if (!email || !otp) {
      return res.status(400).json({ 
        error: 'Email and OTP are required',
        code: 'MISSING_FIELDS'
      });
    }
    
    const verifiedUser = await userModel.verifyOTP(email, otp);
    
    // Send welcome email
    try {
      const EmailService = require('../services/EmailService');
      const emailService = new EmailService();
      await emailService.sendWelcomeEmail(verifiedUser.email, verifiedUser.username);
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError);
    }
    
    res.json({
      success: true,
      user: verifiedUser,
      message: 'Email verified successfully! Your account is now active and you can login.'
    });
  } catch (error) {
    res.status(400).json({ 
      error: error.message,
      code: 'OTP_VERIFICATION_FAILED'
    });
  }
});

// Resend verification email
router.post('/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ 
        error: 'Email is required',
        code: 'MISSING_EMAIL'
      });
    }
    
    const userData = await userModel.resendVerificationEmail(email);
    
    // Send verification email
    const EmailService = require('../services/EmailService');
    const emailService = new EmailService();
    
    const emailResult = await emailService.sendVerificationEmail(
      userData.email, 
      userData.username, 
      userData.verificationToken
    );
    
    res.json({
      success: true,
      message: 'Verification email sent successfully!',
      emailPreview: emailResult.previewUrl // For development
    });
  } catch (error) {
    res.status(400).json({ 
      error: error.message,
      code: 'RESEND_FAILED'
    });
  }
});

// Get available demo accounts
router.get('/demo-accounts', (req, res) => {
  res.json({
    success: true,
    accounts: [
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
        description: 'Specialized access for threat response'
      },
      {
        username: 'basic_user',
        password: 'basic123',
        role: 'Basic User',
        subscription: 'Basic',
        description: 'Limited access to basic features'
      }
    ]
  });
});

module.exports = router;