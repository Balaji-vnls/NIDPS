# 🚀 QUICK START - Run NIDPS Web App on Localhost

## 📍 EXACT STEPS TO RUN ON LOCALHOST

### Step 1: Build the C++ NIDPS Core (Required)

**Windows:**
```cmd
build_windows.bat
```

**If you get compiler errors, install MinGW first:**
1. Download MSYS2: https://www.msys2.org/
2. Install and run: `pacman -S mingw-w64-x86_64-gcc`
3. Add `C:\msys64\mingw64\bin` to PATH
4. Restart terminal and run `build_windows.bat`

### Step 2: Setup Web Application

```cmd
cd web
npm install
cd server
npm install
cd ../client
npm install
cd ..
```

### Step 3: Start the Application

**Option A: Development Mode (Recommended for first run)**
```cmd
cd web
npm run dev
```

**Option B: Production Mode**
```cmd
cd web
npm run build
npm start
```

### Step 4: Access the Web Application

🌐 **MAIN DASHBOARD URL:**
```
http://localhost:3000
```

🔧 **API ENDPOINT:**
```
http://localhost:5000/api
```

🏥 **HEALTH CHECK:**
```
http://localhost:5000/api/health
```

---

## 🔐 LOGIN CREDENTIALS

When you open http://localhost:3000, use these credentials:

```
Username: admin
Password: password
```

---

## 📊 WHAT YOU'LL SEE

### 1. Login Page
- Modern login interface
- NIDPS branding
- Secure authentication

### 2. Main Dashboard
- Real-time packet processing statistics
- Interactive charts showing network activity
- Threat detection metrics
- System status indicators
- Start/Stop NIDPS controls

### 3. Available Pages
- **Dashboard** (`http://localhost:3000/dashboard`) - Main monitoring
- **Threat Analysis** (`http://localhost:3000/threats`) - Advanced analytics
- **System Logs** (`http://localhost:3000/logs`) - Live log monitoring
- **Configuration** (`http://localhost:3000/config`) - System settings

---

## 🎯 EXPECTED BEHAVIOR

### When You First Access http://localhost:3000:

1. **Login Screen** appears
2. Enter `admin` / `password`
3. **Dashboard loads** with:
   - System status (initially stopped)
   - Zero metrics (no packets processed yet)
   - Start NIDPS button

4. **Click "Start NIDPS"** to begin:
   - C++ NIDPS core starts in background
   - Real-time metrics begin updating
   - Charts show live network activity
   - Threat alerts appear when detected

---

## 🔧 TROUBLESHOOTING

### If localhost:3000 doesn't work:

**Check if servers are running:**
```cmd
# Check if React dev server is running
netstat -an | findstr :3000

# Check if Node.js API server is running  
netstat -an | findstr :5000
```

**Restart the servers:**
```cmd
cd web
# Kill any existing processes
taskkill /f /im node.exe
# Restart
npm run dev
```

### If you see "Cannot connect to server":

1. Make sure you're in the `web` directory
2. Run `npm run dev` (not just `npm start`)
3. Wait for both servers to start (React + Node.js)
4. Check console for any error messages

### If NIDPS won't start from dashboard:

1. Make sure `nidps.exe` exists in root directory
2. Run `build_windows.bat` if needed
3. Check if you have administrator privileges

---

## 📱 MOBILE ACCESS

The web app is responsive and works on mobile devices:

**From your phone/tablet on same network:**
```
http://YOUR_COMPUTER_IP:3000
```

To find your computer's IP:
```cmd
ipconfig | findstr IPv4
```

---

## 🎉 SUCCESS INDICATORS

### You'll know it's working when you see:

✅ **Login page loads** at http://localhost:3000
✅ **Dashboard appears** after login
✅ **"Start NIDPS" button** is visible
✅ **Real-time charts** update when NIDPS starts
✅ **WebSocket connection** shows "Connected"
✅ **System logs** appear in the logs section

---

## 🚨 QUICK FIX COMMANDS

If something goes wrong, try these:

```cmd
# Reset everything
cd web
taskkill /f /im node.exe
npm run dev

# If that fails, reinstall:
rmdir /s node_modules
npm install
npm run dev

# If C++ build fails:
cd ..
build_windows.bat
cd web
npm run dev
```

---

## 📞 IMMEDIATE HELP

**Most common issue:** Port already in use
```cmd
# Kill processes on ports 3000 and 5000
netstat -ano | findstr :3000
netstat -ano | findstr :5000
taskkill /f /pid [PID_NUMBER]
```

**Then restart:**
```cmd
cd web
npm run dev
```

---

## 🎯 FINAL URLS TO BOOKMARK

Once running, bookmark these URLs:

- 🏠 **Main App**: http://localhost:3000
- 📊 **Dashboard**: http://localhost:3000/dashboard  
- 🔍 **Threats**: http://localhost:3000/threats
- 📝 **Logs**: http://localhost:3000/logs
- ⚙️ **Config**: http://localhost:3000/config
- 🔧 **API**: http://localhost:5000/api/health

**🚀 Start with: http://localhost:3000**