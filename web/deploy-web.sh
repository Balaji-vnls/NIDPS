#!/bin/bash

echo "🚀 Deploying NIDPS Full-Stack Web Application"
echo "=============================================="
echo ""

# Configuration
DEPLOY_ENV=${1:-production}
DOMAIN=${2:-localhost}

echo "📋 Deployment Configuration:"
echo "   Environment: $DEPLOY_ENV"
echo "   Domain: $DOMAIN"
echo ""

# Check prerequisites
echo "🔍 Checking prerequisites..."

if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✅ Prerequisites check passed"
echo ""

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p data/{logs,database,images}
mkdir -p ssl
echo "✅ Directories created"
echo ""

# Build NIDPS core if not exists
echo "🔨 Building NIDPS core system..."
if [ ! -f "../nidps" ]; then
    echo "   NIDPS binary not found, building..."
    cd ..
    if [ -f "build.sh" ]; then
        ./build.sh
    else
        echo "   Using CMake build..."
        mkdir -p build && cd build
        cmake .. && make -j$(nproc)
        cd ..
    fi
    cd web
fi

if [ -f "../nidps" ]; then
    echo "✅ NIDPS core system ready"
else
    echo "❌ Failed to build NIDPS core system"
    exit 1
fi
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
echo "   Installing root dependencies..."
npm install

echo "   Installing server dependencies..."
cd server && npm install && cd ..

echo "   Installing client dependencies..."
cd client && npm install && cd ..

echo "✅ Dependencies installed"
echo ""

# Build frontend
echo "🏗️  Building React frontend..."
cd client
npm run build
cd ..
echo "✅ Frontend built successfully"
echo ""

# Generate SSL certificates for HTTPS (self-signed for development)
if [ "$DEPLOY_ENV" = "development" ] && [ ! -f "ssl/cert.pem" ]; then
    echo "🔐 Generating self-signed SSL certificates..."
    mkdir -p ssl
    openssl req -x509 -newkey rsa:4096 -keyout ssl/key.pem -out ssl/cert.pem -days 365 -nodes \
        -subj "/C=US/ST=State/L=City/O=Organization/CN=$DOMAIN"
    echo "✅ SSL certificates generated"
    echo ""
fi

# Create environment file
echo "⚙️  Creating environment configuration..."
cat > .env << EOF
NODE_ENV=$DEPLOY_ENV
PORT=5000
CLIENT_URL=http://$DOMAIN:3000
JWT_SECRET=$(openssl rand -base64 32)
DB_HOST=nidps-db
DB_PORT=5432
DB_NAME=nidps
DB_USER=nidps
DB_PASSWORD=nidps_secure_password
REDIS_URL=redis://nidps-redis:6379
EOF
echo "✅ Environment configuration created"
echo ""

# Create nginx configuration
echo "🌐 Creating Nginx configuration..."
cat > nginx.conf << 'EOF'
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server nidps-web:5000;
    }

    upstream frontend {
        server nidps-web:3000;
    }

    server {
        listen 80;
        server_name localhost;

        # Redirect HTTP to HTTPS
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl;
        server_name localhost;

        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;

        # Frontend
        location / {
            proxy_pass http://frontend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # API
        location /api/ {
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # WebSocket
        location /socket.io/ {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
}
EOF
echo "✅ Nginx configuration created"
echo ""

# Create database initialization script
echo "🗄️  Creating database initialization..."
cat > init.sql << 'EOF'
-- NIDPS Database Schema
CREATE TABLE IF NOT EXISTS attack_patterns (
    id SERIAL PRIMARY KEY,
    pattern_id VARCHAR(255) UNIQUE NOT NULL,
    pattern_type VARCHAR(100) NOT NULL,
    severity DECIMAL(3,2) NOT NULL,
    timestamp BIGINT NOT NULL,
    source_sandbox VARCHAR(50) NOT NULL,
    behaviors TEXT[],
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS packet_logs (
    id SERIAL PRIMARY KEY,
    packet_id VARCHAR(255) NOT NULL,
    timestamp BIGINT NOT NULL,
    status VARCHAR(50) NOT NULL,
    threat_score DECIMAL(3,2) NOT NULL,
    source_ip INET,
    dest_ip INET,
    source_port INTEGER,
    dest_port INTEGER,
    protocol VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS system_metrics (
    id SERIAL PRIMARY KEY,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    packets_processed INTEGER DEFAULT 0,
    threats_detected INTEGER DEFAULT 0,
    threats_blocked INTEGER DEFAULT 0,
    uptime_seconds INTEGER DEFAULT 0
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_attack_patterns_timestamp ON attack_patterns(timestamp);
CREATE INDEX IF NOT EXISTS idx_packet_logs_timestamp ON packet_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_packet_logs_status ON packet_logs(status);
CREATE INDEX IF NOT EXISTS idx_system_metrics_timestamp ON system_metrics(timestamp);
EOF
echo "✅ Database schema created"
echo ""

# Deploy with Docker Compose
echo "🐳 Deploying with Docker Compose..."
if [ "$DEPLOY_ENV" = "production" ]; then
    docker-compose -f docker-compose.yml up -d --build
else
    docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
fi

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 10

# Check service health
echo "🏥 Checking service health..."
if curl -f http://localhost:5000/api/health > /dev/null 2>&1; then
    echo "✅ Backend service is healthy"
else
    echo "⚠️  Backend service may not be ready yet"
fi

if curl -f http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend service is healthy"
else
    echo "⚠️  Frontend service may not be ready yet"
fi

echo ""
echo "🎉 NIDPS Web Application Deployed Successfully!"
echo "=============================================="
echo ""
echo "📊 Access URLs:"
echo "   Dashboard: https://$DOMAIN (or http://$DOMAIN:3000)"
echo "   API: http://$DOMAIN:5000/api"
echo "   Health Check: http://$DOMAIN:5000/api/health"
echo ""
echo "🔐 Default Login:"
echo "   Username: admin"
echo "   Password: password"
echo ""
echo "📋 Management Commands:"
echo "   View logs: docker-compose logs -f"
echo "   Stop services: docker-compose down"
echo "   Restart: docker-compose restart"
echo "   Update: ./deploy-web.sh $DEPLOY_ENV $DOMAIN"
echo ""
echo "🔧 Configuration:"
echo "   Environment: $DEPLOY_ENV"
echo "   Database: PostgreSQL on port 5432"
echo "   Redis: Available on port 6379"
echo "   SSL: $([ -f "ssl/cert.pem" ] && echo "Enabled" || echo "Disabled")"
echo ""

# Show running containers
echo "🐳 Running containers:"
docker-compose ps

echo ""
echo "✅ Deployment complete! 🚀"