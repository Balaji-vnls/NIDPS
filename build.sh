#!/bin/bash

echo "Building NIDPS System..."

if [ -d "build" ]; then
    rm -rf build
fi

mkdir build
cd build

cmake ..
make -j$(nproc)

if [ $? -eq 0 ]; then
    echo "Build successful!"
    echo "Executable: build/nidps"
    cp nidps ../
    echo "Copied to root directory"
else
    echo "Build failed!"
    exit 1
fi
