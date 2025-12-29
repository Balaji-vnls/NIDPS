# 🌐 RUN NIDPS WEB APP ON LOCALHOST

## 🎯 DIRECT LOCALHOST ACCESS

### 🚀 FASTEST WAY TO RUN

**Step 1: Open Terminal/Command Prompt**

**Step 2: Navigate to web directory**
```cmd
cd web
```

**Step 3: Run the startup script**

**Windows (Command Prompt):**
```cmd
start-localhost.bat
```

**Windows (PowerShell):**
```powershell
.\start-localhost.ps1
```

**Step 4: Access the application**
```
🌐 MAIN URL: http://localhost:3000
```

---

## 🔗 LOCALHOST URLS

### 📊 Main Application
```
http://localhost:3000
```
**What you'll see:** Login page, then dashboard

### 🔧 API Endpoints
```
http://localhost:5000/api/health
http://localhost:5000/api/nidps/status
http://localhost:5000/api/dashboard/overview
```

### 📱 Specific Pages
```
http://localhost:3000/dashboard    - Main monitoring dashboard
http://localhost:3000/threats     - Threat analysis page
http://localhost:3000/logs        - System logs viewer
http://localhost:3000/config      - Configuration panel
```

---

## 🔐 LOGIN DETAILS

When you open **http://localhost:3000**:

```
Username: admin
Password: password
```

---

## 📋 MANUAL SETUP (If scripts don't work)

### Step 1: Install Dependencies
```cmd
cd web
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..
```

### Step 2: Start Servers
```cmd
npm run dev
```

### Step 3: Open Browser
```
http://localhost:3000
```

---

## 🎯 WHAT TO EXPECT

### 1. First Visit to http://localhost:3000
- **Login screen** appears
- Enter `admin` / `password`
- **Dashboard loads** with system status

### 2. Dashboard Features
- **System Status**: Shows if NIDPS is running
- **Start/Stop Button**: Control NIDPS system
- **Real-time Charts**: Network activity visualization
- **Metrics**: Packets processed, threats detected
- **Navigation**: Access other pages via sidebar

### 3. Interactive Features
- **Start NIDPS**: Click button to start C++ core system
- **Real-time Updates**: Charts update automatically
- **Threat Alerts**: Notifications when threats detected
- **Log Monitoring**: Live system logs
- **Configuration**: Modify system settings

---

## 🔧 TROUBLESHOOTING

### Port Already in Use
```cmd
# Kill processes on ports 3000 and 5000
netstat -ano | findstr :3000
netstat -ano | findstr :5000
taskkill /f /pid [PID_NUMBER]
```

### Cannot Access localhost:3000
1. **Check if servers started:**
   ```cmd
   netstat -an | findstr :3000
   netstat -an | findstr :5000
   ```

2. **Restart servers:**
   ```cmd
   cd web
   npm run dev
   ```

3. **Clear cache and reinstall:**
   ```cmd
   cd web
   rmdir /s node_modules
   npm install
   npm run dev
   ```

### NIDPS Won't Start from Dashboard
1. **Build C++ core first:**
   ```cmd
   cd ..
   build_windows.bat
   cd web
   ```

2. **Check if binary exists:**
   ```cmd
   dir ..\nidps.exe
   ```

---

## 📱 MOBILE/REMOTE ACCESS

### Access from Phone/Tablet
1. **Find your computer's IP:**
   ```cmd
   ipconfig | findstr IPv4
   ```

2. **Access from mobile device:**
   ```
   http://YOUR_COMPUTER_IP:3000
   ```

### Example:
If your computer IP is `192.168.1.100`:
```
http://192.168.1.100:3000
```

---

## 🎉 SUCCESS CHECKLIST

✅ **http://localhost:3000** loads login page
✅ **Login works** with admin/password  
✅ **Dashboard appears** after login
✅ **"Start NIDPS" button** is visible
✅ **Charts and metrics** are displayed
✅ **Navigation menu** works (sidebar)
✅ **Real-time updates** when NIDPS starts

---

## 🚨 QUICK FIXES

### If Nothing Works:
```cmd
# Complete reset
cd web
taskkill /f /im node.exe
rmdir /s /q node_modules server\node_modules client\node_modules
npm run install-all
npm run dev
```

### If C++ NIDPS Won't Build:
```cmd
# Install compiler first
# Download MSYS2: https://www.msys2.org/
# Then run: pacman -S mingw-w64-x86_64-gcc
# Add C:\msys64\mingw64\bin to PATH
# Restart terminal and run: build_windows.bat
```

---

## 🎯 BOOKMARK THESE URLS

**Primary Access:**
- 🏠 http://localhost:3000

**Direct Pages:**
- 📊 http://localhost:3000/dashboard
- 🔍 http://localhost:3000/threats  
- 📝 http://localhost:3000/logs
- ⚙️ http://localhost:3000/config

**API Testing:**
- 🔧 http://localhost:5000/api/health

**🚀 START HERE: http://localhost:3000**