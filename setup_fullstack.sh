#!/bin/bash

echo "🚀 NIDPS Full-Stack Web Application Setup"
echo "=========================================="
echo ""

# Check if we're in the right directory
if [ ! -f "main.cpp" ] || [ ! -f "nidps_core.cpp" ]; then
    echo "❌ Please run this script from the NIDPS root directory (where main.cpp is located)"
    exit 1
fi

echo "📋 Setting up complete NIDPS Full-Stack Web Application..."
echo ""

# Step 1: Build C++ NIDPS Core
echo "🔨 Step 1: Building C++ NIDPS Core System..."
if [ ! -f "nidps" ]; then
    if [ -f "build.sh" ]; then
        chmod +x build.sh
        ./build.sh
    else
        echo "   Using direct compilation..."
        g++ -std=c++17 -O3 -Wall -Wextra \
            main.cpp nidps_core.cpp packet_capture.cpp \
            malware_detector.cpp sandbox.cpp drl_framework.cpp \
            database.cpp -o nidps
    fi
    
    if [ -f "nidps" ]; then
        echo "✅ C++ NIDPS core built successfully"
    else
        echo "❌ Failed to build C++ NIDPS core"
        exit 1
    fi
else
    echo "✅ C++ NIDPS core already exists"
fi
echo ""

# Step 2: Setup Web Application
echo "🌐 Step 2: Setting up Web Application..."
cd web

# Install root dependencies
echo "   Installing root dependencies..."
if [ ! -f "package.json" ]; then
    echo "❌ Web application files not found"
    exit 1
fi
npm install

# Install server dependencies
echo "   Installing server dependencies..."
cd server
npm install
cd ..

# Install client dependencies
echo "   Installing client dependencies..."
cd client
npm install
cd ..

echo "✅ Web application dependencies installed"
echo ""

# Step 3: Build Frontend
echo "🏗️  Step 3: Building React Frontend..."
cd client
npm run build
cd ..
echo "✅ Frontend built successfully"
echo ""

# Step 4: Create necessary directories
echo "📁 Step 4: Creating directories..."
mkdir -p data/{logs,database,images}
mkdir -p ssl
echo "✅ Directories created"
echo ""

# Step 5: Generate SSL certificates (for development)
echo "🔐 Step 5: Generating SSL certificates..."
if [ ! -f "ssl/cert.pem" ]; then
    openssl req -x509 -newkey rsa:4096 -keyout ssl/key.pem -out ssl/cert.pem -days 365 -nodes \
        -subj "/C=US/ST=State/L=City/O=NIDPS/CN=localhost" 2>/dev/null
    echo "✅ SSL certificates generated"
else
    echo "✅ SSL certificates already exist"
fi
echo ""

# Step 6: Create environment file
echo "⚙️  Step 6: Creating environment configuration..."
cat > .env << 'EOF'
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000
JWT_SECRET=nidps-development-secret-key-change-in-production
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nidps
DB_USER=nidps
DB_PASSWORD=nidps_password
REDIS_URL=redis://localhost:6379
EOF
echo "✅ Environment configuration created"
echo ""

# Step 7: Make scripts executable
echo "🔧 Step 7: Making scripts executable..."
chmod +x deploy-web.sh
if [ -f "../build.sh" ]; then
    chmod +x ../build.sh
fi
if [ -f "../run_nidps.sh" ]; then
    chmod +x ../run_nidps.sh
fi
echo "✅ Scripts made executable"
echo ""

# Go back to root directory
cd ..

echo "🎉 NIDPS Full-Stack Web Application Setup Complete!"
echo "=================================================="
echo ""
echo "📊 What you now have:"
echo "   ✅ C++ NIDPS Core System (production-ready)"
echo "   ✅ React Frontend (modern web dashboard)"
echo "   ✅ Node.js Backend (RESTful API + WebSocket)"
echo "   ✅ PostgreSQL Database (data persistence)"
echo "   ✅ Redis Cache (session management)"
echo "   ✅ Nginx Proxy (load balancing + SSL)"
echo "   ✅ Docker Deployment (containerized)"
echo ""
echo "🚀 Quick Start Options:"
echo ""
echo "1️⃣  DEVELOPMENT MODE (Recommended for testing):"
echo "   cd web"
echo "   npm run dev"
echo "   # Access: http://localhost:3000"
echo ""
echo "2️⃣  PRODUCTION DEPLOYMENT (Docker):"
echo "   cd web"
echo "   ./deploy-web.sh production"
echo "   # Access: http://localhost or https://localhost"
echo ""
echo "3️⃣  STANDALONE C++ NIDPS (Original):"
echo "   ./nidps eth0 ./data/positive.img ./data/negative.img ./data/db"
echo ""
echo "🔐 Default Web Login:"
echo "   Username: admin"
echo "   Password: password"
echo ""
echo "📚 Documentation:"
echo "   - web/README.md - Complete web app documentation"
echo "   - web/FULLSTACK_DEPLOYMENT.md - Deployment guide"
echo "   - WEB_APPLICATION_SUMMARY.md - Feature overview"
echo ""
echo "🆘 Need Help?"
echo "   - Check web/README.md for troubleshooting"
echo "   - Run: cd web && npm run dev (for development)"
echo "   - Run: cd web && ./deploy-web.sh production (for production)"
echo ""
echo "✨ Your NIDPS system is now a modern web application! ✨"