@echo off
echo 🚀 Starting NIDPS Web Application on Localhost
echo ===============================================
echo.

echo 📋 Checking prerequisites...

REM Check if we're in the web directory
if not exist "package.json" (
    echo ❌ Please run this script from the web directory
    echo    Current directory: %CD%
    echo    Expected: [project-root]\web
    pause
    exit /b 1
)

REM Check if Node.js is installed
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed or not in PATH
    echo    Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

REM Check if npm is installed
where npm >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ npm is not installed or not in PATH
    pause
    exit /b 1
)

echo ✅ Prerequisites check passed
echo.

REM Check if dependencies are installed
if not exist "node_modules" (
    echo 📦 Installing root dependencies...
    npm install
)

if not exist "server\node_modules" (
    echo 📦 Installing server dependencies...
    cd server
    npm install
    cd ..
)

if not exist "client\node_modules" (
    echo 📦 Installing client dependencies...
    cd client
    npm install
    cd ..
)

echo ✅ Dependencies ready
echo.

REM Kill any existing Node.js processes on our ports
echo 🔧 Cleaning up existing processes...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5000') do taskkill /f /pid %%a >nul 2>&1
timeout /t 2 >nul

echo 🚀 Starting NIDPS Web Application...
echo.
echo 📊 The application will be available at:
echo    🌐 Main Dashboard: http://localhost:3000
echo    🔧 API Endpoint:   http://localhost:5000/api
echo    🏥 Health Check:   http://localhost:5000/api/health
echo.
echo 🔐 Login Credentials:
echo    Username: admin
echo    Password: password
echo.
echo ⏳ Starting servers (this may take a moment)...
echo    - Node.js API Server (Port 5000)
echo    - React Development Server (Port 3000)
echo.

REM Start the development servers
npm run dev

REM If we get here, something went wrong
echo.
echo ❌ Failed to start the application
echo.
echo 🔧 Troubleshooting steps:
echo    1. Make sure ports 3000 and 5000 are not in use
echo    2. Check if you have administrator privileges
echo    3. Try running: npm install
echo    4. Check the error messages above
echo.
pause