Write-Host "🚀 Starting NIDPS Web Application on Localhost" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""

# Check if we're in the web directory
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Please run this script from the web directory" -ForegroundColor Red
    Write-Host "   Current directory: $(Get-Location)" -ForegroundColor Yellow
    Write-Host "   Expected: [project-root]\web" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host "   Please install Node.js from: https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Install dependencies if needed
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installing root dependencies..." -ForegroundColor Yellow
    npm install
}

if (-not (Test-Path "server/node_modules")) {
    Write-Host "📦 Installing server dependencies..." -ForegroundColor Yellow
    Set-Location server
    npm install
    Set-Location ..
}

if (-not (Test-Path "client/node_modules")) {
    Write-Host "📦 Installing client dependencies..." -ForegroundColor Yellow
    Set-Location client
    npm install
    Set-Location ..
}

Write-Host "✅ Dependencies ready" -ForegroundColor Green
Write-Host ""

# Kill existing processes on our ports
Write-Host "🔧 Cleaning up existing processes..." -ForegroundColor Yellow
try {
    Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
} catch {
    # Ignore errors
}

Write-Host "🚀 Starting NIDPS Web Application..." -ForegroundColor Cyan
Write-Host ""
Write-Host "📊 The application will be available at:" -ForegroundColor White
Write-Host "   🌐 Main Dashboard: " -NoNewline -ForegroundColor White
Write-Host "http://localhost:3000" -ForegroundColor Green
Write-Host "   🔧 API Endpoint:   " -NoNewline -ForegroundColor White  
Write-Host "http://localhost:5000/api" -ForegroundColor Green
Write-Host "   🏥 Health Check:   " -NoNewline -ForegroundColor White
Write-Host "http://localhost:5000/api/health" -ForegroundColor Green
Write-Host ""
Write-Host "🔐 Login Credentials:" -ForegroundColor White
Write-Host "   Username: " -NoNewline -ForegroundColor White
Write-Host "admin" -ForegroundColor Cyan
Write-Host "   Password: " -NoNewline -ForegroundColor White
Write-Host "password" -ForegroundColor Cyan
Write-Host ""
Write-Host "⏳ Starting servers (this may take a moment)..." -ForegroundColor Yellow
Write-Host "   - Node.js API Server (Port 5000)" -ForegroundColor Gray
Write-Host "   - React Development Server (Port 3000)" -ForegroundColor Gray
Write-Host ""
Write-Host "🌐 Your browser should automatically open to: " -NoNewline -ForegroundColor White
Write-Host "http://localhost:3000" -ForegroundColor Green
Write-Host ""

# Start the development servers
try {
    npm run dev
} catch {
    Write-Host ""
    Write-Host "❌ Failed to start the application" -ForegroundColor Red
    Write-Host ""
    Write-Host "🔧 Troubleshooting steps:" -ForegroundColor Yellow
    Write-Host "   1. Make sure ports 3000 and 5000 are not in use" -ForegroundColor Gray
    Write-Host "   2. Check if you have administrator privileges" -ForegroundColor Gray
    Write-Host "   3. Try running: npm install" -ForegroundColor Gray
    Write-Host "   4. Check the error messages above" -ForegroundColor Gray
    Write-Host ""
    Read-Host "Press Enter to exit"
}