const express = require('express');
const router = express.Router();
const ThreatIntelligence = require('../models/ThreatIntelligence');
const { 
  authenticateToken, 
  requirePremium, 
  requireCounterAttackAccess,
  requirePermission,
  authenticateApiKey,
  rateLimitByTier,
  PERMISSIONS 
} = require('../middleware/auth');

const threatIntel = new ThreatIntelligence();

// Get threat intelligence data (Premium users only)
router.get('/threats', 
  authenticateToken, 
  requirePremium,
  rateLimitByTier,
  async (req, res) => {
    try {
      const filters = {
        severity: parseInt(req.query.severity) || 1,
        timeRange: parseInt(req.query.timeRange) || 24, // hours
        limit: parseInt(req.query.limit) || 50
      };
      
      const threats = threatIntel.getThreatsForUser(req.user, filters);
      
      res.json({
        success: true,
        data: threats,
        meta: {
          total: threats.length,
          filters: filters,
          userTier: req.user.subscription,
          accessLevel: req.user.role
        }
      });
    } catch (error) {
      res.status(500).json({ 
        error: 'Failed to retrieve threat data',
        details: error.message 
      });
    }
  }
);

// Get detailed threat analysis (Premium users only)
router.get('/threats/:threatId', 
  authenticateToken, 
  requirePremium,
  async (req, res) => {
    try {
      const threat = threatIntel.threatDatabase.find(t => t.id === req.params.threatId);
      
      if (!threat) {
        return res.status(404).json({ 
          error: 'Threat not found',
          threatId: req.params.threatId 
        });
      }
      
      // Filter data based on user permissions
      let responseData = { ...threat };
      
      if (!threatIntel.isCounterAttackTeam(req.user)) {
        // Remove counter-attack specific data for non-counter-attack users
        delete responseData.counterAttackData;
      }
      
      res.json({
        success: true,
        data: responseData,
        accessLevel: req.user.role
      });
    } catch (error) {
      res.status(500).json({ 
        error: 'Failed to retrieve threat details',
        details: error.message 
      });
    }
  }
);

// Export threat data (Premium users only)
router.get('/threats/export/:format', 
  authenticateToken, 
  requirePremium,
  requirePermission(PERMISSIONS.EXPORT_THREAT_DATA),
  async (req, res) => {
    try {
      const format = req.params.format.toLowerCase();
      const threats = threatIntel.getThreatsForUser(req.user);
      
      switch (format) {
        case 'json':
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Content-Disposition', `attachment; filename=threats_${Date.now()}.json`);
          res.json(threats);
          break;
          
        case 'csv':
          const csv = convertToCSV(threats);
          res.setHeader('Content-Type', 'text/csv');
          res.setHeader('Content-Disposition', `attachment; filename=threats_${Date.now()}.csv`);
          res.send(csv);
          break;
          
        case 'stix':
          const stix = convertToSTIX(threats);
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Content-Disposition', `attachment; filename=threats_stix_${Date.now()}.json`);
          res.json(stix);
          break;
          
        default:
          res.status(400).json({ 
            error: 'Unsupported export format',
            supportedFormats: ['json', 'csv', 'stix']
          });
      }
    } catch (error) {
      res.status(500).json({ 
        error: 'Export failed',
        details: error.message 
      });
    }
  }
);

// Counter-attack team endpoints
router.get('/counter-attack/reports', 
  authenticateToken, 
  requireCounterAttackAccess,
  async (req, res) => {
    try {
      const reports = threatIntel.getCounterAttackReports(req.user);
      
      res.json({
        success: true,
        data: reports,
        meta: {
          total: reports.length,
          accessLevel: 'COUNTER_ATTACK_TEAM'
        }
      });
    } catch (error) {
      res.status(403).json({ 
        error: error.message 
      });
    }
  }
);

// Get threat attribution data (Counter-attack team only)
router.get('/counter-attack/attribution/:threatId', 
  authenticateToken, 
  requireCounterAttackAccess,
  async (req, res) => {
    try {
      const threat = threatIntel.threatDatabase.find(t => t.id === req.params.threatId);
      
      if (!threat) {
        return res.status(404).json({ 
          error: 'Threat not found' 
        });
      }
      
      res.json({
        success: true,
        data: {
          threatId: threat.id,
          attribution: threat.counterAttackData.attributionData,
          threatActor: threat.counterAttackData.threatActorProfile,
          geolocation: threat.counterAttackData.sourceGeolocation,
          forensics: threat.counterAttackData.forensicEvidence
        }
      });
    } catch (error) {
      res.status(500).json({ 
        error: 'Failed to retrieve attribution data',
        details: error.message 
      });
    }
  }
);

// Submit counter-attack response (Counter-attack team only)
router.post('/counter-attack/response', 
  authenticateToken, 
  requireCounterAttackAccess,
  async (req, res) => {
    try {
      const { threatId, responseActions, notes } = req.body;
      
      const response = {
        id: `RESPONSE_${Date.now()}`,
        threatId: threatId,
        respondedBy: req.user.username,
        timestamp: new Date(),
        actions: responseActions,
        notes: notes,
        status: 'COMPLETED'
      };
      
      // In production, this would be stored in database
      console.log('Counter-attack response submitted:', response);
      
      res.json({
        success: true,
        data: response,
        message: 'Response recorded successfully'
      });
    } catch (error) {
      res.status(500).json({ 
        error: 'Failed to submit response',
        details: error.message 
      });
    }
  }
);

// API endpoints for programmatic access
router.get('/api/threats', 
  authenticateApiKey,
  requirePremium,
  rateLimitByTier,
  async (req, res) => {
    try {
      const threats = threatIntel.getThreatsForUser(req.user);
      
      res.json({
        success: true,
        data: threats,
        apiVersion: '1.0',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        error: 'API request failed',
        details: error.message 
      });
    }
  }
);

// Real-time threat feed (WebSocket endpoint would be implemented separately)
router.get('/feed/realtime', 
  authenticateToken, 
  requirePremium,
  (req, res) => {
    res.json({
      message: 'Real-time threat feed available via WebSocket',
      endpoint: '/ws/threat-feed',
      authentication: 'Bearer token required',
      subscription: req.user.subscription
    });
  }
);

// Helper functions
function convertToCSV(threats) {
  if (threats.length === 0) return '';
  
  const headers = ['ID', 'Timestamp', 'Severity', 'Classification', 'Source IP', 'Dest IP', 'Protocol'];
  const rows = threats.map(threat => [
    threat.id,
    threat.timestamp,
    threat.severity,
    threat.classification.join(';'),
    threat.sourceIp,
    threat.destIp,
    threat.protocol
  ]);
  
  return [headers, ...rows].map(row => row.join(',')).join('\n');
}

function convertToSTIX(threats) {
  // STIX 2.1 format for threat intelligence sharing
  return {
    type: 'bundle',
    id: `bundle--${Date.now()}`,
    spec_version: '2.1',
    objects: threats.map(threat => ({
      type: 'indicator',
      id: `indicator--${threat.id.toLowerCase()}`,
      created: threat.timestamp,
      modified: threat.timestamp,
      pattern: `[network-traffic:src_ref.value = '${threat.sourceIp}']`,
      labels: ['malicious-activity'],
      confidence: Math.round(threat.severity * 10)
    }))
  };
}

module.exports = router;