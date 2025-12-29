# Network Intrusion Detection and Prevention System (NIDPS)

## ⚠️ IMPORTANT: You Need a C++ Compiler!

**Before building, you must install a C++ compiler. See [QUICKSTART.md](QUICKSTART.md) for installation instructions.**

## Overview

Production-grade NIDPS with dual sandbox architecture and Deep Reinforcement Learning (DRL) framework for advanced malware detection and prevention.

## Architecture

### Components

1. **Packet Capture Module**: Captures incoming network packets from custom input stream
2. **Malware Detector**: Initial threat detection using signatures, heuristics, and entropy analysis
3. **Positive Sandbox**: First-stage isolated environment for malware analysis
4. **Negative Sandbox**: Second-stage verification for false negative detection
5. **Sandbox Orchestrator**: Manages sandbox execution and behavior monitoring
6. **DRL Framework**: Learns attack patterns and behaviors from sandbox observations
7. **Database**: Stores learned patterns and packet logs

### Workflow

```
Incoming Packet
    |
    v
Malware Detection
    |
    +---> [Malicious Detected] ---> Positive Sandbox
    |                                    |
    |                                    v
    |                              DRL Learning
    |                                    |
    |                                    v
    |                              Clean Packet
    |                                    |
    |                                    v
    |                              Negative Sandbox (Verification)
    |                                    |
    |                                    v
    |                              [If Still Malicious]
    |                                    |
    |                                    v
    |                              DRL Learning + Clean Again
    |                                    |
    +---> [Clean] ----------------------+
                                         |
                                         v
                                   Host System
```

## Quick Start

### Step 1: Check for Compiler

**Windows:**
```cmd
CHECK_COMPILER.bat
```

**Linux/Mac:**
```bash
g++ --version
```

### Step 2: Install Compiler (if needed)

**Windows - MSYS2 (Recommended):**
1. Download from https://www.msys2.org/
2. Install and run MSYS2 terminal:
   ```bash
   pacman -Syu
   pacman -S mingw-w64-x86_64-gcc
   ```
3. Add `C:\msys64\mingw64\bin` to PATH
4. Restart terminal

**Linux:**
```bash
sudo apt install build-essential  # Ubuntu/Debian
sudo yum install gcc-c++          # CentOS/RHEL
```

See [QUICKSTART.md](QUICKSTART.md) for detailed instructions.

### Step 3: Build

**Windows:**
```cmd
build_windows.bat
```

**Linux/Mac:**
```bash
chmod +x build.sh
./build.sh
```

### Step 4: Run

**Windows:**
```cmd
run_windows.bat
```

**Linux/Mac:**
```bash
./run_nidps.sh eth0
```

## Features

- Real-time packet capture and analysis
- Signature-based malware detection
- Heuristic analysis
- Entropy-based detection
- Dual sandbox architecture (positive and negative)
- False negative detection
- Deep Reinforcement Learning framework
- Attack pattern learning and storage
- Automated packet cleaning
- Thread-safe database operations
- Production-grade error handling

## Requirements

- C++17 compatible compiler
- CMake 3.10+ (optional)
- POSIX threads support

## Security Features

- Isolated sandbox environments
- Multi-stage verification
- Behavioral analysis
- System compromise detection
- Attack pattern recognition
- Continuous learning from threats

## Database

The system maintains logs of:
- Attack patterns with severity levels
- Packet processing history
- Threat scores and classifications
- Sandbox analysis results

## License

Production use - All rights reserved
