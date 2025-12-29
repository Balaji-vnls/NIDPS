# NIDPS Full-Stack Web Application

## 🌟 Overview

A complete full-stack web application for the Network Intrusion Detection and Prevention System (NIDPS) featuring:

- **React Frontend** - Modern, responsive dashboard with real-time monitoring
- **Node.js Backend** - RESTful API with WebSocket support
- **PostgreSQL Database** - Persistent data storage
- **Redis Cache** - Session management and caching
- **Nginx Proxy** - Load balancing and SSL termination
- **Docker Deployment** - Containerized production deployment

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Client  │────│  Nginx Proxy    │────│  Node.js API    │
│   (Port 3000)   │    │  (Port 80/443)  │    │  (Port 5000)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
                       ┌─────────────────┐             │
                       │  C++ NIDPS Core │─────────────┤
                       │  (Background)   │             │
                       └─────────────────┘             │
                                                        │
                       ┌─────────────────┐    ┌─────────────────┐
                       │  PostgreSQL DB  │────│  Redis Cache    │
                       │  (Port 5432)    │    │  (Port 6379)    │
                       └─────────────────┘    └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for development)
- C++ compiler (for NIDPS core)

### One-Command Deployment

```bash
# Clone and deploy
git clone <repository>
cd nidps/web
chmod +x deploy-web.sh
./deploy-web.sh production
```

### Development Setup

```bash
# Install dependencies
npm run install-all

# Start development servers
npm run dev
```

## 📊 Features

### Dashboard
- **Real-time Monitoring** - Live packet processing statistics
- **Threat Visualization** - Interactive charts and graphs
- **System Status** - NIDPS core system health monitoring
- **Performance Metrics** - CPU, memory, and network usage

### Threat Analysis
- **Attack Pattern Recognition** - DRL-learned threat patterns
- **Sandbox Analysis** - Positive/negative sandbox results
- **Threat Classification** - Severity levels and types
- **Historical Data** - Trend analysis and reporting

### System Management
- **Configuration** - Real-time system configuration
- **Log Monitoring** - Live system logs with filtering
- **User Authentication** - Secure login and session management
- **API Integration** - RESTful API with WebSocket support

## 🔧 Configuration

### Environment Variables

```bash
NODE_ENV=production
PORT=5000
CLIENT_URL=http://localhost:3000
JWT_SECRET=your-secret-key
DB_HOST=nidps-db
DB_PORT=5432
DB_NAME=nidps
DB_USER=nidps
DB_PASSWORD=secure_password
REDIS_URL=redis://nidps-redis:6379
```

### NIDPS Integration

The web application integrates with the C++ NIDPS core through:

1. **Process Management** - Start/stop NIDPS system
2. **Real-time Communication** - WebSocket for live updates
3. **Data Collection** - Parse NIDPS output for metrics
4. **Configuration Management** - Dynamic configuration updates

## 🐳 Docker Deployment

### Production Deployment

```bash
# Deploy with Docker Compose
./deploy-web.sh production your-domain.com

# Or manually
docker-compose up -d --build
```

### Services

- **nidps-web** - Main application (React + Node.js)
- **nidps-db** - PostgreSQL database
- **nidps-redis** - Redis cache
- **nidps-nginx** - Nginx reverse proxy

### Volumes

- `postgres_data` - Database persistence
- `redis_data` - Cache persistence
- `nidps_images` - Sandbox images
- Host mounts for logs and database

## 🔐 Security

### Authentication
- JWT-based authentication
- Secure session management
- Password hashing with bcrypt

### Network Security
- HTTPS with SSL certificates
- Nginx reverse proxy
- Rate limiting and CORS protection

### Default Credentials
```
Username: admin
Password: password
```

**⚠️ Change default credentials in production!**

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Token verification
- `POST /api/auth/logout` - User logout

### NIDPS Control
- `POST /api/nidps/start` - Start NIDPS system
- `POST /api/nidps/stop` - Stop NIDPS system
- `GET /api/nidps/status` - Get system status
- `GET /api/nidps/metrics` - Get performance metrics

### Dashboard Data
- `GET /api/dashboard/overview` - Dashboard overview
- `GET /api/dashboard/threats` - Threat analytics
- `GET /api/dashboard/network` - Network activity
- `GET /api/dashboard/sandbox` - Sandbox metrics

### Configuration
- `GET /api/nidps/config` - Get configuration
- `PUT /api/nidps/config` - Update configuration
- `GET /api/nidps/logs` - Get system logs

## 🔄 WebSocket Events

### Client → Server
- `subscribe-realtime` - Subscribe to real-time updates
- `get-dashboard-data` - Request dashboard data

### Server → Client
- `dashboard-data` - Dashboard data update
- `threat-alert` - New threat detected
- `metrics-update` - Performance metrics update
- `nidps-status` - NIDPS status change
- `system-log` - New log entry

## 📈 Monitoring

### Health Checks
```bash
# Application health
curl http://localhost:5000/api/health

# Service status
docker-compose ps

# View logs
docker-compose logs -f nidps-web
```

### Metrics Collection
- Packet processing statistics
- Threat detection rates
- System performance metrics
- User activity logs

## 🛠️ Development

### Project Structure
```
web/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts
│   │   └── ...
│   └── package.json
├── server/                 # Node.js backend
│   ├── controllers/        # Business logic
│   ├── routes/            # API routes
│   ├── websocket/         # WebSocket handlers
│   └── package.json
├── docker-compose.yml     # Docker services
├── Dockerfile            # Application container
└── deploy-web.sh         # Deployment script
```

### Development Commands

```bash
# Install all dependencies
npm run install-all

# Start development servers
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test
```

### Adding New Features

1. **Frontend Components** - Add to `client/src/components/`
2. **API Endpoints** - Add to `server/routes/`
3. **WebSocket Events** - Add to `server/websocket/`
4. **Database Schema** - Update `init.sql`

## 🚨 Troubleshooting

### Common Issues

**Port conflicts:**
```bash
# Check port usage
netstat -tulpn | grep :5000
# Kill process if needed
sudo kill -9 <PID>
```

**Database connection:**
```bash
# Check database logs
docker-compose logs nidps-db
# Reset database
docker-compose down -v && docker-compose up -d
```

**NIDPS core not starting:**
```bash
# Check NIDPS binary
ls -la ../nidps
# Rebuild if needed
cd .. && ./build.sh && cd web
```

### Log Locations

- Application logs: `docker-compose logs nidps-web`
- Database logs: `docker-compose logs nidps-db`
- Nginx logs: `docker-compose logs nidps-nginx`
- NIDPS core logs: Check application output

## 📚 Documentation

- [API Documentation](./docs/API.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [Development Guide](./docs/DEVELOPMENT.md)
- [Security Guide](./docs/SECURITY.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Check the troubleshooting section
- Review the logs for error messages
- Ensure all prerequisites are installed
- Verify network connectivity and ports

---

**🎉 Your NIDPS Web Application is ready for production deployment!**