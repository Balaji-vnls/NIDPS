#!/bin/bash

echo "NIDPS Deployment Validation"
echo "==========================="
echo ""

ERRORS=0

# Check compiler
echo "Checking C++ compiler..."
if command -v g++ &> /dev/null; then
    VERSION=$(g++ --version | head -n1)
    echo "✓ g++ found: $VERSION"
    
    # Check C++17 support
    echo 'int main(){auto x=42;return 0;}' | g++ -std=c++17 -x c++ - -o /tmp/test_cpp17 2>/dev/null
    if [ $? -eq 0 ]; then
        echo "✓ C++17 support confirmed"
        rm -f /tmp/test_cpp17
    else
        echo "✗ C++17 not supported"
        ERRORS=$((ERRORS + 1))
    fi
else
    echo "✗ g++ not found"
    ERRORS=$((ERRORS + 1))
fi

# Check build system
echo ""
echo "Checking build system..."
if [ -f "Makefile" ]; then
    echo "✓ Makefile found"
fi

if [ -f "CMakeLists.txt" ]; then
    echo "✓ CMakeLists.txt found"
fi

if [ -f "build.sh" ]; then
    echo "✓ build.sh found"
    chmod +x build.sh
fi

# Check source files
echo ""
echo "Checking source files..."
REQUIRED_FILES=(
    "main.cpp"
    "nidps_core.cpp"
    "nidps_core.h"
    "packet_capture.cpp"
    "packet_capture.h"
    "malware_detector.cpp"
    "malware_detector.h"
    "sandbox.cpp"
    "sandbox.h"
    "drl_framework.cpp"
    "drl_framework.h"
    "database.cpp"
    "database.h"
    "config.h"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "✓ $file"
    else
        echo "✗ $file missing"
        ERRORS=$((ERRORS + 1))
    fi
done

# Test compilation
echo ""
echo "Testing compilation..."
if [ -f "test_build.cpp" ]; then
    g++ -std=c++17 -Wall -Wextra test_build.cpp -o test_build 2>/dev/null
    if [ $? -eq 0 ]; then
        echo "✓ Test compilation successful"
        ./test_build > /dev/null 2>&1
        if [ $? -eq 0 ]; then
            echo "✓ Test execution successful"
        else
            echo "✗ Test execution failed"
            ERRORS=$((ERRORS + 1))
        fi
        rm -f test_build
    else
        echo "✗ Test compilation failed"
        ERRORS=$((ERRORS + 1))
    fi
fi

# Check deployment files
echo ""
echo "Checking deployment files..."
DEPLOY_FILES=(
    "deploy.sh"
    "docker/Dockerfile"
    "docker/docker-compose.yml"
    "DEPLOYMENT.md"
)

for file in "${DEPLOY_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "✓ $file"
    else
        echo "✗ $file missing"
        ERRORS=$((ERRORS + 1))
    fi
done

# Check permissions
echo ""
echo "Checking permissions..."
if [ -w "." ]; then
    echo "✓ Write permissions in current directory"
else
    echo "✗ No write permissions"
    ERRORS=$((ERRORS + 1))
fi

# Summary
echo ""
echo "=========================="
if [ $ERRORS -eq 0 ]; then
    echo "✓ DEPLOYMENT READY!"
    echo "=========================="
    echo ""
    echo "Next steps:"
    echo "1. Build: ./build.sh"
    echo "2. Run: ./run_nidps.sh"
    echo "3. Deploy: sudo ./deploy.sh"
    echo ""
else
    echo "✗ DEPLOYMENT NOT READY"
    echo "=========================="
    echo ""
    echo "Found $ERRORS error(s). Please fix them first."
    echo ""
    echo "Common fixes:"
    echo "- Install g++: sudo apt install build-essential"
    echo "- Check file permissions"
    echo "- Verify all source files are present"
    echo ""
fi

exit $ERRORS