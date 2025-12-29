const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// User roles and permissions
const USER_ROLES = {
  ADMIN: 'admin',
  PREMIUM: 'premium', 
  BASIC: 'basic',
  COUNTER_ATTACK_TEAM: 'counter_attack_team'
};

const PERMISSIONS = {
  VIEW_DASHBOARD: 'view_dashboard',
  VIEW_THREATS: 'view_threats',
  VIEW_DETAILED_THREATS: 'view_detailed_threats',
  EXPORT_THREAT_DATA: 'export_threat_data',
  MANAGE_USERS: 'manage_users',
  SYSTEM_CONTROL: 'system_control',
  COUNTER_ATTACK_ACCESS: 'counter_attack_access'
};

// Role-based permissions mapping
const ROLE_PERMISSIONS = {
  [USER_ROLES.ADMIN]: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_THREATS,
    PERMISSIONS.VIEW_DETAILED_THREATS,
    PERMISSIONS.EXPORT_THREAT_DATA,
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.SYSTEM_CONTROL,
    PERMISSIONS.COUNTER_ATTACK_ACCESS
  ],
  [USER_ROLES.PREMIUM]: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_THREATS,
    PERMISSIONS.VIEW_DETAILED_THREATS,
    PERMISSIONS.EXPORT_THREAT_DATA
  ],
  [USER_ROLES.COUNTER_ATTACK_TEAM]: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_THREATS,
    PERMISSIONS.VIEW_DETAILED_THREATS,
    PERMISSIONS.EXPORT_THREAT_DATA,
    PERMISSIONS.COUNTER_ATTACK_ACCESS
  ],
  [USER_ROLES.BASIC]: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_THREATS
  ]
};

class User {
  constructor() {
    // Enhanced user database with premium features
    this.users = [
      {
        id: 1,
        username: 'BALAJI_V_N',
        email: 'admin@nidps.com',
        password: bcrypt.hashSync('1234567890', 12), // New admin password
        role: USER_ROLES.ADMIN,
        subscription: 'enterprise',
        isActive: true,
        lastLogin: null,
        createdAt: new Date('2024-01-01'),
        apiKey: 'nidps_admin_' + this.generateApiKey(),
        profile: {
          fullName: 'BALAJI V N',
          department: 'Security Operations',
          title: 'System Administrator'
        }
      },
      {
        id: 2,
        username: 'premium_user',
        email: 'premium@nidps.com',
        password: '$2a$12$8k5Az2GO9q3ZH4VKFNGpUeUNlrqy.Oa6pkuCjHJOtbqrPpAOqjm2u', // premium123
        role: USER_ROLES.PREMIUM,
        subscription: 'premium',
        isActive: true,
        lastLogin: null,
        createdAt: new Date('2024-01-15'),
        apiKey: 'nidps_premium_' + this.generateApiKey()
      },
      {
        id: 3,
        username: 'counter_attack',
        email: 'counterattack@nidps.com',
        password: '$2a$12$9m6Bz3HP0r4AI5VLGOHqVeVOmssy.Pb7qlvDkIKPucstqsAOrkn3v', // counter123
        role: USER_ROLES.COUNTER_ATTACK_TEAM,
        subscription: 'enterprise',
        isActive: true,
        lastLogin: null,
        createdAt: new Date('2024-01-10'),
        apiKey: 'nidps_counter_' + this.generateApiKey()
      },
      {
        id: 4,
        username: 'basic_user',
        email: 'basic@nidps.com',
        password: '$2a$12$7l4By2FO8q2YG3UKEMFpTdTMkrqx.Na5pkvBjGJNsaqrqpAOqjm2u', // basic123
        role: USER_ROLES.BASIC,
        subscription: 'basic',
        isActive: true,
        lastLogin: null,
        createdAt: new Date('2024-02-01'),
        apiKey: null // Basic users don't get API access
      }
    ];
  }

  generateApiKey() {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15) +
           Date.now().toString(36);
  }

  async authenticate(username, password) {
    const user = this.users.find(u => u.username === username);
    
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    // Check if email is verified (except for pre-existing demo accounts)
    if (user.hasOwnProperty('isEmailVerified') && !user.isEmailVerified) {
      throw new Error('Please verify your email address before logging in');
    }

    // Check if account is active
    if (!user.isActive) {
      throw new Error('Account is not active. Please contact administrator.');
    }

    // Update last login
    user.lastLogin = new Date();

    // Generate JWT token with enhanced claims
    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        subscription: user.subscription,
        permissions: ROLE_PERMISSIONS[user.role] || [],
        apiKey: user.apiKey
      },
      process.env.JWT_SECRET || 'nidps-enhanced-secret-key',
      { 
        expiresIn: '24h',
        issuer: 'NIDPS-Security-System',
        audience: 'NIDPS-Users'
      }
    );

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        subscription: user.subscription,
        permissions: ROLE_PERMISSIONS[user.role] || [],
        lastLogin: user.lastLogin,
        apiKey: user.apiKey
      }
    };
  }

  async verifyToken(token) {
    try {
      const decoded = jwt.verify(
        token, 
        process.env.JWT_SECRET || 'nidps-enhanced-secret-key'
      );
      
      const user = this.users.find(u => u.id === decoded.userId && u.isActive);
      if (!user) {
        throw new Error('User not found or inactive');
      }

      return {
        userId: decoded.userId,
        username: decoded.username,
        email: decoded.email,
        role: decoded.role,
        subscription: decoded.subscription,
        permissions: decoded.permissions,
        apiKey: decoded.apiKey
      };
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  hasPermission(user, permission) {
    return user.permissions && user.permissions.includes(permission);
  }

  isPremiumUser(user) {
    return user.subscription === 'premium' || 
           user.subscription === 'enterprise' ||
           user.role === USER_ROLES.ADMIN ||
           user.role === USER_ROLES.COUNTER_ATTACK_TEAM;
  }

  isCounterAttackTeam(user) {
    return user.role === USER_ROLES.COUNTER_ATTACK_TEAM ||
           user.role === USER_ROLES.ADMIN;
  }

  getUserById(id) {
    return this.users.find(u => u.id === id);
  }

  getAllUsers() {
    return this.users.map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      subscription: user.subscription,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt
    }));
  }

  async registerUser(userData) {
    const { username, password, email, profile } = userData;

    // Check if username already exists
    if (this.users.find(u => u.username === username)) {
      throw new Error('Username already exists');
    }

    // Check if email already exists
    if (this.users.find(u => u.email === email)) {
      throw new Error('Email already exists');
    }

    // Validate password strength
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }

    // Generate new user ID
    const newId = Math.max(...this.users.map(u => u.id)) + 1;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate OTP for email verification
    const crypto = require('crypto');
    const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create new user (default to basic role, but not active until verified)
    const newUser = {
      id: newId,
      username,
      email,
      password: hashedPassword,
      role: USER_ROLES.BASIC, // New users start as basic
      subscription: 'basic',
      isActive: false, // Not active until email is verified
      isEmailVerified: false,
      emailOTP: otp,
      otpExpires: otpExpires,
      otpAttempts: 0, // Track failed attempts
      lastLogin: null,
      createdAt: new Date(),
      apiKey: null, // Basic users don't get API access initially
      profile: {
        fullName: profile?.fullName || username,
        department: profile?.department || 'General',
        title: profile?.title || 'User'
      }
    };

    // Add to users array
    this.users.push(newUser);

    return {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      subscription: newUser.subscription,
      createdAt: newUser.createdAt,
      profile: newUser.profile,
      otp: otp,
      requiresVerification: true
    };
  }

  async verifyOTP(email, otp) {
    const user = this.users.find(u => 
      u.email === email && 
      !u.isEmailVerified
    );

    if (!user) {
      throw new Error('User not found or already verified');
    }

    // Check if OTP has expired
    if (user.otpExpires < new Date()) {
      throw new Error('OTP has expired. Please request a new one.');
    }

    // Check attempt limit (max 5 attempts)
    if (user.otpAttempts >= 5) {
      throw new Error('Too many failed attempts. Please request a new OTP.');
    }

    // Check if OTP matches
    if (user.emailOTP !== otp) {
      user.otpAttempts = (user.otpAttempts || 0) + 1;
      throw new Error(`Invalid OTP. ${5 - user.otpAttempts} attempts remaining.`);
    }

    // OTP is correct - activate user account
    user.isActive = true;
    user.isEmailVerified = true;
    user.emailOTP = null;
    user.otpExpires = null;
    user.otpAttempts = 0;

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      subscription: user.subscription,
      profile: user.profile
    };
  }

  async resendOTP(email) {
    const user = this.users.find(u => u.email === email && !u.isEmailVerified);

    if (!user) {
      throw new Error('User not found or already verified');
    }

    // Generate new OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.emailOTP = otp;
    user.otpExpires = otpExpires;
    user.otpAttempts = 0; // Reset attempts

    return {
      username: user.username,
      email: user.email,
      otp: otp
    };
  }

  updateUserSubscription(userId, subscription) {
    const user = this.users.find(u => u.id === userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.subscription = subscription;
    
    // Generate API key for premium users
    if (subscription !== 'basic' && !user.apiKey) {
      user.apiKey = 'nidps_' + subscription + '_' + this.generateApiKey();
    }

    return user;
  }
}

module.exports = {
  User,
  USER_ROLES,
  PERMISSIONS,
  ROLE_PERMISSIONS
};