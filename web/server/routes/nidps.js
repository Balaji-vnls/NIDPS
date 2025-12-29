const express = require('express');
const router = express.Router();

module.exports = (nidpsController) => {
  // Start NIDPS system
  router.post('/start', async (req, res) => {
    try {
      const config = req.body;
      const result = await nidpsController.startNIDPS(config);
      res.json(result);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  // Stop NIDPS system
  router.post('/stop', async (req, res) => {
    try {
      const result = await nidpsController.stopNIDPS();
      res.json(result);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get NIDPS status
  router.get('/status', (req, res) => {
    try {
      const status = nidpsController.getStatus();
      res.json(status);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get system metrics
  router.get('/metrics', (req, res) => {
    try {
      const metrics = nidpsController.getMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get attack patterns
  router.get('/attack-patterns', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit) || 50;
      const patterns = await nidpsController.getAttackPatterns(limit);
      res.json(patterns);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get system logs
  router.get('/logs', async (req, res) => {
    try {
      const level = req.query.level || 'all';
      const limit = parseInt(req.query.limit) || 100;
      const logs = await nidpsController.getSystemLogs(level, limit);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get configuration
  router.get('/config', (req, res) => {
    try {
      const config = {
        interface: 'eth0',
        positiveImage: './data/images/positive_sandbox.img',
        negativeImage: './data/images/negative_sandbox.img',
        database: './data/database',
        threatThreshold: 0.7,
        maxQueueSize: 10000
      };
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update configuration
  router.put('/config', (req, res) => {
    try {
      // In a real implementation, this would update the configuration
      const config = req.body;
      res.json({ success: true, message: 'Configuration updated', config });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};