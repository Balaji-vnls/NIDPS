class WebSocketHandler {
  constructor(io, nidpsController) {
    this.io = io;
    this.nidpsController = nidpsController;
    this.connectedClients = new Set();
    
    this.setupSocketHandlers();
    this.setupNIDPSEventHandlers();
  }

  setupSocketHandlers() {
    this.io.on('connection', (socket) => {
      console.log(`🔌 Client connected: ${socket.id}`);
      this.connectedClients.add(socket.id);
      
      // Send initial data
      socket.emit('dashboard-data', this.nidpsController.getDashboardData());
      
      // Handle client events
      socket.on('subscribe-realtime', () => {
        socket.join('realtime');
        console.log(`📊 Client ${socket.id} subscribed to realtime updates`);
      });
      
      socket.on('unsubscribe-realtime', () => {
        socket.leave('realtime');
        console.log(`📊 Client ${socket.id} unsubscribed from realtime updates`);
      });
      
      socket.on('get-dashboard-data', () => {
        socket.emit('dashboard-data', this.nidpsController.getDashboardData());
      });
      
      socket.on('disconnect', () => {
        console.log(`🔌 Client disconnected: ${socket.id}`);
        this.connectedClients.delete(socket.id);
      });
    });
  }

  setupNIDPSEventHandlers() {
    // Listen to NIDPS events and broadcast to clients
    this.nidpsController.on('nidps-started', () => {
      this.broadcast('nidps-status', { status: 'started', timestamp: new Date() });
    });
    
    this.nidpsController.on('nidps-stopped', (code) => {
      this.broadcast('nidps-status', { status: 'stopped', code, timestamp: new Date() });
    });
    
    this.nidpsController.on('threat-detected', (threat) => {
      this.broadcast('threat-alert', threat);
    });
    
    this.nidpsController.on('attack-pattern', (pattern) => {
      this.broadcast('attack-pattern', pattern);
    });
    
    this.nidpsController.on('metrics-update', (metrics) => {
      this.io.to('realtime').emit('metrics-update', metrics);
    });
    
    this.nidpsController.on('nidps-output', (output) => {
      this.io.to('realtime').emit('system-log', {
        timestamp: new Date(),
        level: 'info',
        message: output
      });
    });
    
    this.nidpsController.on('nidps-error', (error) => {
      this.broadcast('system-error', {
        timestamp: new Date(),
        level: 'error',
        message: error
      });
    });
  }

  broadcast(event, data) {
    this.io.emit(event, data);
  }

  broadcastToRoom(room, event, data) {
    this.io.to(room).emit(event, data);
  }

  getConnectedClientsCount() {
    return this.connectedClients.size;
  }
}

module.exports = WebSocketHandler;