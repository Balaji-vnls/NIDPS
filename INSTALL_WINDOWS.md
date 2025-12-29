# Windows Installation Guide for NIDPS

## Prerequisites

You need a C++ compiler to build this project. Choose one of the following options:

### Option 1: MinGW-w64 (Recommended for Windows)

1. **Download MSYS2** (easiest way to get MinGW):
   - Visit: https://www.msys2.org/
   - Download the installer (msys2-x86_64-*.exe)
   - Run the installer

2. **Install MinGW toolchain**:
   ```bash
   # Open MSYS2 terminal and run:
   pacman -Syu
   pacman -S mingw-w64-x86_64-gcc mingw-w64-x86_64-cmake make
   ```

3. **Add to PATH**:
   - Add `C:\msys64\mingw64\bin` to your Windows PATH environment variable
   - Restart your terminal

4. **Verify installation**:
   ```cmd
   g++ --version
   ```

### Option 2: Visual Studio Build Tools

1. **Download Visual Studio Build Tools**:
   - Visit: https://visualstudio.microsoft.com/downloads/
   - Scroll to "Tools for Visual Studio"
   - Download "Build Tools for Visual Studio 2022"

2. **Install C++ build tools**:
   - Run the installer
   - Select "Desktop development with C++"
   - Install

3. **Use Developer Command Prompt**:
   - Search for "Developer Command Prompt for VS 2022" in Start menu
   - Run the build from there

### Option 3: Chocolatey (Package Manager)

```powershell
# Install Chocolatey first (if not installed):
# Run PowerShell as Administrator and execute:
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Then install MinGW:
choco install mingw
```

## Building NIDPS

Once you have a C++ compiler installed:

### Method 1: Using the Build Script (Easiest)

```cmd
build_windows.bat
```

### Method 2: Manual Compilation

```cmd
mkdir build
cd build

g++ -std=c++17 -O3 -Wall -Wextra -I.. ^
    ../main.cpp ^
    ../nidps_core.cpp ^
    ../packet_capture.cpp ^
    ../malware_detector.cpp ^
    ../sandbox.cpp ^
    ../drl_framework.cpp ^
    ../database.cpp ^
    -o nidps.exe
```

### Method 3: Using CMake (After installing compiler)

```cmd
mkdir build
cd build
cmake -G "MinGW Makefiles" ..
cmake --build .
```

## Running NIDPS

```cmd
run_windows.bat
```

Or directly:

```cmd
nidps.exe eth0 C:\nidps\images\positive.img C:\nidps\images\negative.img .\nidps_database
```

## Troubleshooting

### "g++ is not recognized"
- Make sure MinGW bin directory is in your PATH
- Restart your terminal after installation

### "cmake is not recognized"
- Install CMake: `choco install cmake` or download from https://cmake.org/

### Permission Errors
- Run terminal as Administrator for network packet capture

### Build Errors
- Ensure you have C++17 compatible compiler (GCC 7+, MSVC 2017+)
- Check that all source files are present

## Quick Start (Recommended)

1. Install MSYS2 from https://www.msys2.org/
2. Open MSYS2 terminal:
   ```bash
   pacman -Syu
   pacman -S mingw-w64-x86_64-gcc
   ```
3. Add `C:\msys64\mingw64\bin` to Windows PATH
4. Restart PowerShell/CMD
5. Run: `build_windows.bat`
6. Run: `run_windows.bat`

## System Requirements

- Windows 10/11 (64-bit)
- 4GB RAM minimum
- C++17 compatible compiler
- Administrator privileges (for network capture)
