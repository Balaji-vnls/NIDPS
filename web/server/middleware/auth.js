const { User, PERMISSIONS } = require('../models/User');

const userModel = new User();

// Enhanced authentication middleware
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ 
        error: 'Access token required',
        code: 'NO_TOKEN'
      });
    }
    
    const user = await userModel.verifyToken(token);
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ 
      error: 'Invalid or expired token',
      code: 'INVALID_TOKEN'
    });
  }
};

// Permission-based authorization middleware
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        code: 'NOT_AUTHENTICATED'
      });
    }
    
    if (!userModel.hasPermission(req.user, permission)) {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        code: 'INSUFFICIENT_PERMISSIONS',
        required: permission,
        userRole: req.user.role
      });
    }
    
    next();
  };
};

// Premium subscription middleware
const requirePremium = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Authentication required',
      code: 'NOT_AUTHENTICATED'
    });
  }
  
  if (!userModel.isPremiumUser(req.user)) {
    return res.status(403).json({ 
      error: 'Premium subscription required',
      code: 'PREMIUM_REQUIRED',
      currentSubscription: req.user.subscription,
      upgradeUrl: '/upgrade-to-premium'
    });
  }
  
  next();
};

// Counter-attack team access middleware
const requireCounterAttackAccess = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Authentication required',
      code: 'NOT_AUTHENTICATED'
    });
  }
  
  if (!userModel.isCounterAttackTeam(req.user)) {
    return res.status(403).json({ 
      error: 'Counter-attack team access required',
      code: 'COUNTER_ATTACK_ACCESS_REQUIRED',
      userRole: req.user.role
    });
  }
  
  next();
};

// API key authentication (for programmatic access)
const authenticateApiKey = async (req, res, next) => {
  try {
    const apiKey = req.headers['x-api-key'];
    
    if (!apiKey) {
      return res.status(401).json({ 
        error: 'API key required',
        code: 'NO_API_KEY'
      });
    }
    
    const user = userModel.users.find(u => u.apiKey === apiKey && u.isActive);
    
    if (!user) {
      return res.status(403).json({ 
        error: 'Invalid API key',
        code: 'INVALID_API_KEY'
      });
    }
    
    req.user = {
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      subscription: user.subscription,
      permissions: require('../models/User').ROLE_PERMISSIONS[user.role] || []
    };
    
    next();
  } catch (error) {
    return res.status(500).json({ 
      error: 'Authentication error',
      code: 'AUTH_ERROR'
    });
  }
};

// Rate limiting middleware for different user tiers
const rateLimitByTier = (req, res, next) => {
  const limits = {
    basic: 100,      // 100 requests per hour
    premium: 1000,   // 1000 requests per hour
    enterprise: 10000 // 10000 requests per hour
  };
  
  const userLimit = limits[req.user.subscription] || limits.basic;
  
  // In production, implement proper rate limiting with Redis
  // For now, just add the limit info to the response headers
  res.set({
    'X-RateLimit-Limit': userLimit,
    'X-RateLimit-Remaining': userLimit - 1,
    'X-RateLimit-Reset': new Date(Date.now() + 3600000).toISOString()
  });
  
  next();
};

module.exports = {
  authenticateToken,
  requirePermission,
  requirePremium,
  requireCounterAttackAccess,
  authenticateApiKey,
  rateLimitByTier,
  PERMISSIONS
};