# NIDPS Full-Stack Web Application - Complete Deployment Guide

## 🌟 What You Now Have

A **complete full-stack web application** that transforms your C++ NIDPS system into a modern, web-based security platform:

### 🎯 Frontend (React)
- **Modern Dashboard** - Real-time monitoring with interactive charts
- **Threat Analysis** - Visual threat detection and pattern analysis  
- **System Logs** - Live log monitoring with filtering and search
- **Configuration Panel** - Dynamic system configuration
- **Authentication** - Secure login and session management
- **Responsive Design** - Works on desktop, tablet, and mobile

### 🔧 Backend (Node.js)
- **RESTful API** - Complete API for all NIDPS operations
- **WebSocket Server** - Real-time updates and notifications
- **NIDPS Integration** - Direct integration with C++ NIDPS core
- **Database Management** - PostgreSQL for persistent data
- **Authentication** - JWT-based secure authentication
- **Process Management** - Start/stop NIDPS system remotely

### 🗄️ Database & Infrastructure
- **PostgreSQL** - Robust data persistence
- **Redis** - Caching and session management
- **Nginx** - Reverse proxy and load balancing
- **Docker** - Containerized deployment
- **SSL/HTTPS** - Secure communications

## 🚀 Deployment Options

### Option 1: One-Command Deployment (Recommended)

```bash
cd web
chmod +x deploy-web.sh
./deploy-web.sh production
```

This will:
- ✅ Build the C++ NIDPS core
- ✅ Install all dependencies
- ✅ Build the React frontend
- ✅ Set up PostgreSQL database
- ✅ Configure Redis cache
- ✅ Set up Nginx reverse proxy
- ✅ Deploy with Docker Compose
- ✅ Generate SSL certificates
- ✅ Start all services

### Option 2: Manual Development Setup

```bash
# 1. Install dependencies
cd web
npm run install-all

# 2. Build NIDPS core (if not already built)
cd ..
./build.sh  # or build_windows.bat on Windows
cd web

# 3. Start development servers
npm run dev
```

### Option 3: Docker Production Deployment

```bash
cd web
docker-compose up -d --build
```

## 🌐 Access Your Application

After deployment, access your NIDPS web application:

### 🔗 URLs
- **Dashboard**: http://localhost:3000 (or https://localhost with SSL)
- **API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

### 🔐 Default Login
```
Username: admin
Password: password
```

**⚠️ Important: Change these credentials in production!**

## 📊 Features Overview

### 1. Real-Time Dashboard
- **Live Metrics**: Packets processed, threats detected, system uptime
- **Interactive Charts**: Real-time network activity visualization
- **Status Indicators**: NIDPS system status and WebSocket connection
- **Threat Alerts**: Real-time threat notifications

### 2. Threat Analysis
- **Attack Patterns**: Visual representation of learned attack patterns
- **Threat Distribution**: Pie charts and bar graphs of threat types
- **Severity Analysis**: High/medium/low threat categorization
- **Historical Data**: Time-based threat analysis

### 3. System Management
- **Start/Stop Control**: Remote NIDPS system control
- **Configuration**: Real-time system configuration updates
- **Log Monitoring**: Live system logs with filtering
- **Performance Metrics**: System resource monitoring

### 4. Advanced Features
- **WebSocket Integration**: Real-time updates without page refresh
- **Responsive Design**: Works on all devices
- **Export Functionality**: Download logs and reports
- **Search & Filter**: Advanced data filtering capabilities

## 🔧 System Integration

### How It Works

```
Web Browser ←→ React Frontend ←→ Node.js API ←→ C++ NIDPS Core
                     ↓                ↓              ↓
                PostgreSQL      WebSocket      File System
                   ↓              Server         Logs/DB
                Redis Cache        ↓
                                Real-time
                               Updates
```

### Data Flow

1. **C++ NIDPS Core** processes network packets
2. **Node.js Controller** monitors NIDPS output
3. **WebSocket Server** broadcasts real-time updates
4. **React Frontend** displays live data
5. **PostgreSQL** stores persistent data
6. **Redis** caches session data

## 🐳 Docker Services

Your deployment includes these services:

### Core Services
- **nidps-web** - Main application (React + Node.js)
- **nidps-db** - PostgreSQL database
- **nidps-redis** - Redis cache
- **nidps-nginx** - Nginx reverse proxy

### Service Management
```bash
# View running services
docker-compose ps

# View logs
docker-compose logs -f nidps-web

# Restart services
docker-compose restart

# Stop all services
docker-compose down

# Update and redeploy
./deploy-web.sh production
```

## 📈 Monitoring & Management

### Health Monitoring
```bash
# Check application health
curl http://localhost:5000/api/health

# Check service status
docker-compose ps

# Monitor logs in real-time
docker-compose logs -f
```

### Performance Metrics
The dashboard provides real-time monitoring of:
- Packet processing rate
- Threat detection statistics
- System resource usage
- Network activity patterns
- Sandbox execution metrics
- DRL learning progress

## 🔐 Security Features

### Authentication & Authorization
- JWT-based authentication
- Secure session management
- Password hashing with bcrypt
- Role-based access control

### Network Security
- HTTPS with SSL certificates
- Nginx reverse proxy
- Rate limiting protection
- CORS configuration
- Input validation and sanitization

### Data Protection
- Encrypted database connections
- Secure API endpoints
- Session timeout management
- Audit logging

## 🛠️ Customization

### Adding New Features

1. **Frontend Components**
   ```bash
   # Add new React component
   cd web/client/src/components
   # Create YourComponent.js
   ```

2. **API Endpoints**
   ```bash
   # Add new API route
   cd web/server/routes
   # Create your-route.js
   ```

3. **Database Schema**
   ```bash
   # Update database schema
   cd web
   # Edit init.sql
   ```

### Configuration Options

Edit `web/.env` for environment-specific settings:
```bash
NODE_ENV=production
PORT=5000
JWT_SECRET=your-secret-key
DB_HOST=nidps-db
DB_NAME=nidps
# ... more options
```

## 🚨 Troubleshooting

### Common Issues & Solutions

**Port Conflicts:**
```bash
# Check what's using the port
netstat -tulpn | grep :5000
# Kill the process
sudo kill -9 <PID>
```

**Database Connection Issues:**
```bash
# Reset database
docker-compose down -v
docker-compose up -d nidps-db
```

**NIDPS Core Not Starting:**
```bash
# Check if binary exists
ls -la ../nidps
# Rebuild if needed
cd .. && ./build.sh && cd web
```

**Frontend Build Issues:**
```bash
# Clear cache and rebuild
cd web/client
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Log Analysis
```bash
# Application logs
docker-compose logs nidps-web

# Database logs  
docker-compose logs nidps-db

# Nginx logs
docker-compose logs nidps-nginx

# All logs
docker-compose logs
```

## 📚 API Documentation

### Authentication Endpoints
```
POST /api/auth/login      - User login
GET  /api/auth/verify     - Token verification
POST /api/auth/logout     - User logout
```

### NIDPS Control Endpoints
```
POST /api/nidps/start     - Start NIDPS system
POST /api/nidps/stop      - Stop NIDPS system
GET  /api/nidps/status    - Get system status
GET  /api/nidps/metrics   - Get performance metrics
GET  /api/nidps/config    - Get configuration
PUT  /api/nidps/config    - Update configuration
```

### Dashboard Endpoints
```
GET /api/dashboard/overview  - Dashboard data
GET /api/dashboard/threats   - Threat analytics
GET /api/dashboard/network   - Network activity
GET /api/dashboard/sandbox   - Sandbox metrics
```

## 🎯 Production Checklist

### Before Going Live

- [ ] Change default admin credentials
- [ ] Configure proper SSL certificates
- [ ] Set up database backups
- [ ] Configure log rotation
- [ ] Set up monitoring alerts
- [ ] Test disaster recovery
- [ ] Configure firewall rules
- [ ] Set up domain name and DNS
- [ ] Configure email notifications
- [ ] Test all functionality

### Security Hardening

- [ ] Use strong JWT secrets
- [ ] Enable rate limiting
- [ ] Configure HTTPS only
- [ ] Set up fail2ban
- [ ] Regular security updates
- [ ] Database access restrictions
- [ ] Network segmentation
- [ ] Audit logging enabled

## 🎉 Success!

You now have a **complete, production-ready, full-stack web application** for your NIDPS system!

### What You've Achieved

✅ **Modern Web Interface** - Professional dashboard with real-time monitoring
✅ **Complete API** - RESTful API with WebSocket support  
✅ **Database Integration** - Persistent data storage with PostgreSQL
✅ **Real-Time Updates** - Live threat monitoring and system status
✅ **Secure Authentication** - JWT-based user management
✅ **Production Deployment** - Docker-based containerized deployment
✅ **SSL/HTTPS Support** - Secure communications
✅ **Responsive Design** - Works on all devices
✅ **Comprehensive Logging** - Full system monitoring and debugging

### Next Steps

1. **Access your dashboard** at http://localhost:3000
2. **Login** with admin/password
3. **Start the NIDPS system** from the dashboard
4. **Monitor real-time threats** and system performance
5. **Customize** the interface for your needs
6. **Deploy to production** with your domain

**🚀 Your NIDPS system is now a modern, web-based security platform!**