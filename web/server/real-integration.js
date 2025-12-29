// REAL NIDPS INTEGRATION - Replace simulation with actual C++ output parsing

const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// REAL metrics from C++ NIDPS
let nidpsProcess = null;
let isRunning = false;
let realStats = {
  packetsProcessed: 0,
  threatsDetected: 0,
  threatsBlocked: 0,
  uptime: 0,
  lastActivity: null
};

// Parse REAL C++ NIDPS output
function parseNIDPSOutput(output) {
  const line = output.toString().trim();
  
  // Real packet processing detection
  if (line.includes('[NIDPS] Processing packet:')) {
    realStats.packetsProcessed++;
    realStats.lastActivity = new Date();
    console.log(`📦 Packet processed: ${realStats.packetsProcessed}`);
  }
  
  // Real threat detection
  if (line.includes('Malware detected')) {
    realStats.threatsDetected++;
    console.log(`🚨 Threat detected: ${realStats.threatsDetected}`);
    
    // Extract threat score if available
    const scoreMatch = line.match(/Threat Score: ([\d.]+)/);
    if (scoreMatch) {
      const threatScore = parseFloat(scoreMatch[1]);
      console.log(`   Threat Score: ${threatScore}`);
    }
  }
  
  // Real threat blocking
  if (line.includes('Packet cleaned') || line.includes('CLEANED_AND_DELIVERED')) {
    realStats.threatsBlocked++;
    console.log(`🛡️ Threat blocked: ${realStats.threatsBlocked}`);
  }
  
  // Sandbox analysis results
  if (line.includes('POSITIVE sandbox confirmed malware')) {
    console.log(`🔬 Positive sandbox confirmed threat`);
  }
  
  if (line.includes('NEGATIVE sandbox')) {
    console.log(`🔍 Negative sandbox verification`);
  }
  
  // DRL learning events
  if (line.includes('Attack pattern identified:')) {
    const patternMatch = line.match(/Attack pattern identified: (\w+)/);
    if (patternMatch) {
      console.log(`🧠 DRL learned pattern: ${patternMatch[1]}`);
    }
  }
}

// Start REAL NIDPS system
app.post('/api/nidps/start', (req, res) => {
  if (isRunning) {
    return res.status(400).json({ error: 'NIDPS is already running' });
  }

  try {
    const nidpsBinary = path.join(__dirname, '../../nidps.exe');
    
    // Check if binary exists
    if (!fs.existsSync(nidpsBinary)) {
      return res.status(500).json({ 
        error: 'NIDPS binary not found. Please build the C++ system first.' 
      });
    }

    // Start REAL C++ NIDPS process
    nidpsProcess = spawn(nidpsBinary, [
      'eth0',                                    // Network interface
      './data/images/positive_sandbox.img',     // Positive sandbox
      './data/images/negative_sandbox.img',     // Negative sandbox
      './data/database'                         // Database path
    ], {
      stdio: ['pipe', 'pipe', 'pipe']
    });

    // Parse REAL output from C++ NIDPS
    nidpsProcess.stdout.on('data', (data) => {
      parseNIDPSOutput(data);
    });

    nidpsProcess.stderr.on('data', (data) => {
      console.error(`NIDPS Error: ${data}`);
    });

    nidpsProcess.on('close', (code) => {
      console.log(`NIDPS process exited with code ${code}`);
      isRunning = false;
      nidpsProcess = null;
    });

    nidpsProcess.on('error', (error) => {
      console.error(`Failed to start NIDPS: ${error}`);
      isRunning = false;
      nidpsProcess = null;
    });

    isRunning = true;
    realStats.uptime = Date.now();
    
    res.json({ 
      success: true, 
      message: 'Real NIDPS started successfully',
      pid: nidpsProcess.pid
    });
    
  } catch (error) {
    res.status(500).json({ error: 'Failed to start NIDPS: ' + error.message });
  }
});

// Stop REAL NIDPS system
app.post('/api/nidps/stop', (req, res) => {
  if (!isRunning || !nidpsProcess) {
    return res.status(400).json({ error: 'NIDPS is not running' });
  }

  nidpsProcess.kill('SIGTERM');
  
  // Force kill after 5 seconds if graceful shutdown fails
  setTimeout(() => {
    if (nidpsProcess && !nidpsProcess.killed) {
      nidpsProcess.kill('SIGKILL');
    }
  }, 5000);
  
  isRunning = false;
  nidpsProcess = null;
  
  res.json({ success: true, message: 'NIDPS stopped successfully' });
});

// Get REAL status and metrics
app.get('/api/nidps/status', (req, res) => {
  res.json({
    isRunning,
    pid: nidpsProcess ? nidpsProcess.pid : null,
    uptime: isRunning ? Date.now() - realStats.uptime : 0,
    stats: realStats,
    lastActivity: realStats.lastActivity,
    dataSource: 'REAL_NIDPS_OUTPUT'  // Indicates real data
  });
});

// Get detailed metrics
app.get('/api/nidps/metrics', (req, res) => {
  const currentTime = Date.now();
  const uptimeSeconds = isRunning ? Math.floor((currentTime - realStats.uptime) / 1000) : 0;
  
  res.json({
    ...realStats,
    uptimeSeconds,
    uptimeFormatted: formatUptime(uptimeSeconds),
    packetsPerSecond: uptimeSeconds > 0 ? (realStats.packetsProcessed / uptimeSeconds).toFixed(2) : 0,
    threatRate: realStats.packetsProcessed > 0 ? 
      ((realStats.threatsDetected / realStats.packetsProcessed) * 100).toFixed(2) : 0,
    blockRate: realStats.threatsDetected > 0 ? 
      ((realStats.threatsBlocked / realStats.threatsDetected) * 100).toFixed(2) : 0
  });
});

// Helper function to format uptime
function formatUptime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  } else {
    return `${secs}s`;
  }
}

// Health check with real system info
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    nidps_status: {
      isRunning,
      pid: nidpsProcess ? nidpsProcess.pid : null,
      realMetrics: realStats
    },
    integration: 'REAL_CPP_NIDPS'
  });
});

// Authentication (same as before)
const users = [{ id: 1, username: 'admin', password: 'password' }];

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  
  if (user) {
    res.json({
      token: 'real-nidps-token',
      user: { id: user.id, username: user.username }
    });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.get('/api/auth/verify', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (token === 'real-nidps-token') {
    res.json({ user: { id: 1, username: 'admin' } });
  } else {
    res.status(401).json({ error: 'Invalid token' });
  }
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 REAL NIDPS Web Server running on port ${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}`);
  console.log(`🔗 Integration: REAL C++ NIDPS OUTPUT PARSING`);
  console.log(`📈 Metrics: LIVE DATA FROM ACTUAL SYSTEM`);
});

module.exports = app;