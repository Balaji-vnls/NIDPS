const express = require('express');
const router = express.Router();

module.exports = (nidpsController) => {
  // Get dashboard overview data
  router.get('/overview', (req, res) => {
    try {
      const data = nidpsController.getDashboardData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get real-time statistics
  router.get('/stats', (req, res) => {
    try {
      const stats = nidpsController.getStatus().stats;
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get threat analytics
  router.get('/threats', (req, res) => {
    try {
      const timeRange = req.query.range || '1h';
      const data = nidpsController.getDashboardData();
      
      // Filter data based on time range
      let filteredData = data.realtimeData;
      const now = new Date();
      
      switch (timeRange) {
        case '1h':
          filteredData = data.realtimeData.filter(d => 
            new Date(d.timestamp) > new Date(now - 60 * 60 * 1000)
          );
          break;
        case '24h':
          filteredData = data.realtimeData.filter(d => 
            new Date(d.timestamp) > new Date(now - 24 * 60 * 60 * 1000)
          );
          break;
        case '7d':
          filteredData = data.realtimeData.filter(d => 
            new Date(d.timestamp) > new Date(now - 7 * 24 * 60 * 60 * 1000)
          );
          break;
      }
      
      res.json({
        timeRange,
        data: filteredData,
        summary: {
          totalThreats: data.metrics.threatsDetected,
          blockedThreats: data.metrics.threatsBlocked,
          threatRate: data.metrics.threatRate
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get network activity
  router.get('/network', (req, res) => {
    try {
      const data = nidpsController.getDashboardData();
      res.json({
        packetsProcessed: data.metrics.packetsProcessed,
        realtimeData: data.realtimeData.slice(-60), // Last minute
        lastActivity: data.lastActivity
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get sandbox activity
  router.get('/sandbox', (req, res) => {
    try {
      const data = nidpsController.getDashboardData();
      
      // Simulate sandbox metrics
      const sandboxMetrics = {
        positive: {
          executions: Math.floor(data.metrics.threatsDetected * 0.8),
          malwareDetected: data.metrics.threatsDetected,
          avgExecutionTime: 2.5
        },
        negative: {
          executions: Math.floor(data.metrics.threatsDetected * 0.3),
          falseNegatives: Math.floor(data.metrics.threatsDetected * 0.1),
          avgExecutionTime: 1.8
        }
      };
      
      res.json(sandboxMetrics);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get DRL learning progress
  router.get('/drl', (req, res) => {
    try {
      const data = nidpsController.getDashboardData();
      
      // Simulate DRL metrics
      const drlMetrics = {
        patternsLearned: data.attackPatterns.length,
        learningRate: 0.001,
        accuracy: 94.5,
        trainingIterations: Math.floor(data.metrics.packetsProcessed / 32),
        recentPatterns: data.attackPatterns.slice(-10)
      };
      
      res.json(drlMetrics);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};