const { spawn, exec } = require('child_process');
const fs = require('fs-extra');
const path = require('path');
const EventEmitter = require('events');

class NIDPSController extends EventEmitter {
  constructor() {
    super();
    this.nidpsProcess = null;
    this.isRunning = false;
    this.stats = {
      packetsProcessed: 0,
      threatsDetected: 0,
      threatsBlocked: 0,
      uptime: 0,
      lastActivity: null
    };
    this.realtimeData = [];
    this.attackPatterns = [];
    this.systemLogs = [];
    
    // Start collecting metrics
    this.startMetricsCollection();
  }

  async initialize() {
    try {
      console.log('🔧 Initializing NIDPS Controller...');
      
      // Ensure NIDPS binary exists
      const nidpsBinary = path.join(__dirname, '../../../nidps');
      if (!await fs.pathExists(nidpsBinary)) {
        console.log('📦 NIDPS binary not found, attempting to build...');
        await this.buildNIDPS();
      }
      
      // Create necessary directories
      await fs.ensureDir('./data/logs');
      await fs.ensureDir('./data/database');
      
      console.log('✅ NIDPS Controller initialized');
      return true;
    } catch (error) {
      console.error('❌ Failed to initialize NIDPS Controller:', error);
      return false;
    }
  }

  async buildNIDPS() {
    return new Promise((resolve, reject) => {
      console.log('🔨 Building NIDPS system...');
      
      const buildScript = process.platform === 'win32' ? 'build_windows.bat' : './build.sh';
      const buildProcess = spawn(buildScript, [], {
        cwd: path.join(__dirname, '../../..'),
        shell: true
      });

      buildProcess.stdout.on('data', (data) => {
        console.log(`Build: ${data}`);
      });

      buildProcess.stderr.on('data', (data) => {
        console.error(`Build Error: ${data}`);
      });

      buildProcess.on('close', (code) => {
        if (code === 0) {
          console.log('✅ NIDPS build successful');
          resolve();
        } else {
          console.error('❌ NIDPS build failed');
          reject(new Error(`Build failed with code ${code}`));
        }
      });
    });
  }

  async startNIDPS(config = {}) {
    if (this.isRunning) {
      throw new Error('NIDPS is already running');
    }

    try {
      const {
        interface: networkInterface = 'eth0',
        positiveImage = './data/images/positive_sandbox.img',
        negativeImage = './data/images/negative_sandbox.img',
        database = './data/database'
      } = config;

      console.log('🚀 Starting NIDPS system...');
      
      const nidpsBinary = path.join(__dirname, '../../../nidps');
      this.nidpsProcess = spawn(nidpsBinary, [networkInterface, positiveImage, negativeImage, database], {
        stdio: ['pipe', 'pipe', 'pipe']
      });

      this.nidpsProcess.stdout.on('data', (data) => {
        const output = data.toString();
        console.log(`NIDPS: ${output}`);
        this.parseNIDPSOutput(output);
        this.emit('nidps-output', output);
      });

      this.nidpsProcess.stderr.on('data', (data) => {
        const error = data.toString();
        console.error(`NIDPS Error: ${error}`);
        this.emit('nidps-error', error);
      });

      this.nidpsProcess.on('close', (code) => {
        console.log(`NIDPS process exited with code ${code}`);
        this.isRunning = false;
        this.emit('nidps-stopped', code);
      });

      this.isRunning = true;
      this.stats.uptime = Date.now();
      this.emit('nidps-started');
      
      return { success: true, message: 'NIDPS started successfully' };
    } catch (error) {
      console.error('Failed to start NIDPS:', error);
      throw error;
    }
  }

  async stopNIDPS() {
    if (!this.isRunning || !this.nidpsProcess) {
      throw new Error('NIDPS is not running');
    }

    return new Promise((resolve) => {
      this.nidpsProcess.on('close', () => {
        this.isRunning = false;
        this.nidpsProcess = null;
        console.log('🛑 NIDPS stopped');
        resolve({ success: true, message: 'NIDPS stopped successfully' });
      });

      // Graceful shutdown
      this.nidpsProcess.kill('SIGTERM');
      
      // Force kill after 5 seconds
      setTimeout(() => {
        if (this.nidpsProcess) {
          this.nidpsProcess.kill('SIGKILL');
        }
      }, 5000);
    });
  }

  parseNIDPSOutput(output) {
    // Parse NIDPS output for metrics and events
    if (output.includes('Processing packet:')) {
      this.stats.packetsProcessed++;
      this.stats.lastActivity = new Date();
    }
    
    if (output.includes('Malware detected')) {
      this.stats.threatsDetected++;
      this.extractThreatInfo(output);
    }
    
    if (output.includes('Packet cleaned')) {
      this.stats.threatsBlocked++;
    }
    
    if (output.includes('Attack pattern identified:')) {
      this.extractAttackPattern(output);
    }
    
    // Add to system logs
    this.systemLogs.push({
      timestamp: new Date(),
      level: this.getLogLevel(output),
      message: output.trim()
    });
    
    // Keep only last 1000 logs
    if (this.systemLogs.length > 1000) {
      this.systemLogs = this.systemLogs.slice(-1000);
    }
    
    // Update realtime data
    this.updateRealtimeData();
  }

  extractThreatInfo(output) {
    // Extract threat information from NIDPS output
    const threatMatch = output.match(/Threat Score: ([\d.]+)/);
    const packetMatch = output.match(/packet (\w+)/);
    
    if (threatMatch && packetMatch) {
      const threat = {
        id: packetMatch[1],
        score: parseFloat(threatMatch[1]),
        timestamp: new Date(),
        status: 'detected'
      };
      
      this.emit('threat-detected', threat);
    }
  }

  extractAttackPattern(output) {
    const patternMatch = output.match(/Attack pattern identified: (\w+)/);
    if (patternMatch) {
      const pattern = {
        id: Date.now().toString(),
        type: patternMatch[1],
        timestamp: new Date(),
        severity: 'high'
      };
      
      this.attackPatterns.push(pattern);
      this.emit('attack-pattern', pattern);
    }
  }

  getLogLevel(output) {
    if (output.includes('ERROR') || output.includes('FAILED')) return 'error';
    if (output.includes('WARNING') || output.includes('Malware detected')) return 'warning';
    if (output.includes('INFO') || output.includes('Processing')) return 'info';
    return 'debug';
  }

  updateRealtimeData() {
    const now = new Date();
    this.realtimeData.push({
      timestamp: now,
      packetsProcessed: this.stats.packetsProcessed,
      threatsDetected: this.stats.threatsDetected,
      threatsBlocked: this.stats.threatsBlocked
    });
    
    // Keep only last hour of data (assuming 1 data point per second)
    if (this.realtimeData.length > 3600) {
      this.realtimeData = this.realtimeData.slice(-3600);
    }
  }

  startMetricsCollection() {
    // Collect metrics every second
    setInterval(() => {
      if (this.isRunning) {
        this.updateRealtimeData();
        this.emit('metrics-update', this.getMetrics());
      }
    }, 1000);
  }

  getStatus() {
    return {
      isRunning: this.isRunning,
      pid: this.nidpsProcess ? this.nidpsProcess.pid : null,
      uptime: this.isRunning ? Date.now() - this.stats.uptime : 0,
      stats: this.stats
    };
  }

  getMetrics() {
    return {
      stats: this.stats,
      realtimeData: this.realtimeData.slice(-60), // Last minute
      attackPatterns: this.attackPatterns.slice(-10), // Last 10 patterns
      systemLogs: this.systemLogs.slice(-50) // Last 50 logs
    };
  }

  getDashboardData() {
    const uptime = this.isRunning ? Date.now() - this.stats.uptime : 0;
    
    return {
      status: this.getStatus(),
      metrics: {
        packetsProcessed: this.stats.packetsProcessed,
        threatsDetected: this.stats.threatsDetected,
        threatsBlocked: this.stats.threatsBlocked,
        uptime: uptime,
        threatRate: this.stats.packetsProcessed > 0 ? 
          (this.stats.threatsDetected / this.stats.packetsProcessed * 100).toFixed(2) : 0
      },
      realtimeData: this.realtimeData.slice(-300), // Last 5 minutes
      attackPatterns: this.attackPatterns.slice(-20),
      systemLogs: this.systemLogs.slice(-100),
      lastActivity: this.stats.lastActivity
    };
  }

  async getAttackPatterns(limit = 50) {
    return this.attackPatterns.slice(-limit);
  }

  async getSystemLogs(level = 'all', limit = 100) {
    let logs = this.systemLogs;
    
    if (level !== 'all') {
      logs = logs.filter(log => log.level === level);
    }
    
    return logs.slice(-limit);
  }

  shutdown() {
    if (this.isRunning) {
      this.stopNIDPS();
    }
  }
}

module.exports = NIDPSController;