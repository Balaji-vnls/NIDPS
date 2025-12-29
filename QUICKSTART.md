# NIDPS Quick Start Guide

## You Need a C++ Compiler First!

Your system doesn't have a C++ compiler installed. Here's the fastest way to get started:

## Option 1: MSYS2 (Recommended - 5 minutes)

1. **Download MSYS2**: https://www.msys2.org/
   - Click the big download button
   - Run the installer (keep default settings)

2. **Install compiler** (in MSYS2 terminal):
   ```bash
   pacman -Syu
   pacman -S mingw-w64-x86_64-gcc
   ```

3. **Add to PATH**:
   - Press Windows key, search "Environment Variables"
   - Click "Environment Variables" button
   - Under "System variables", find "Path", click "Edit"
   - Click "New" and add: `C:\msys64\mingw64\bin`
   - Click OK on all windows

4. **Restart PowerShell** and run:
   ```powershell
   .\setup_windows.ps1
   ```

## Option 2: Chocolatey (If you have it)

```powershell
# Run as Administrator
choco install mingw
```

Then restart PowerShell and run:
```powershell
.\setup_windows.ps1
```

## Option 3: Visual Studio Build Tools

1. Download: https://visualstudio.microsoft.com/downloads/
2. Install "Build Tools for Visual Studio 2022"
3. Select "Desktop development with C++"
4. Open "Developer Command Prompt for VS 2022"
5. Navigate to this folder and run: `build_windows.bat`

## After Installing Compiler

Run the setup script:
```powershell
.\setup_windows.ps1
```

Or build directly:
```cmd
build_windows.bat
```

Then run:
```cmd
run_windows.bat
```

## Verify Compiler Installation

After installing, verify with:
```cmd
g++ --version
```

You should see version information. If not, restart your terminal.

## Need Help?

See `INSTALL_WINDOWS.md` for detailed instructions.
