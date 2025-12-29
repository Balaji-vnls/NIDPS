#!/bin/bash

echo "NIDPS Dependency Installation Script"
echo "===================================="
echo ""

# Detect OS
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    OS="linux"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    OS="macos"
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
    OS="windows"
else
    echo "Unsupported OS: $OSTYPE"
    exit 1
fi

echo "Detected OS: $OS"
echo ""

# Install compiler based on OS
case $OS in
    "linux")
        echo "Installing build tools for Linux..."
        if command -v apt-get &> /dev/null; then
            sudo apt-get update
            sudo apt-get install -y build-essential cmake git
        elif command -v yum &> /dev/null; then
            sudo yum groupinstall -y "Development Tools"
            sudo yum install -y cmake git
        elif command -v dnf &> /dev/null; then
            sudo dnf groupinstall -y "Development Tools"
            sudo dnf install -y cmake git
        else
            echo "Package manager not found. Please install build-essential manually."
            exit 1
        fi
        ;;
    
    "macos")
        echo "Installing build tools for macOS..."
        if ! command -v brew &> /dev/null; then
            echo "Installing Homebrew..."
            /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
        fi
        brew install gcc cmake git
        ;;
    
    "windows")
        echo "For Windows, please install MSYS2 manually:"
        echo "1. Download from: https://www.msys2.org/"
        echo "2. Install and run: pacman -S mingw-w64-x86_64-gcc mingw-w64-x86_64-cmake"
        echo "3. Add C:\\msys64\\mingw64\\bin to PATH"
        exit 0
        ;;
esac

# Verify installation
echo ""
echo "Verifying installation..."

if command -v g++ &> /dev/null; then
    echo "✓ g++ found: $(g++ --version | head -n1)"
else
    echo "✗ g++ not found"
    exit 1
fi

if command -v cmake &> /dev/null; then
    echo "✓ cmake found: $(cmake --version | head -n1)"
else
    echo "✗ cmake not found"
fi

echo ""
echo "Dependencies installed successfully!"
echo "You can now build NIDPS with: ./build.sh"