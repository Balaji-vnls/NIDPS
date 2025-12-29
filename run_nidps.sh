#!/bin/bash

echo "Starting NIDPS System..."

if [ ! -f "nidps" ]; then
    echo "NIDPS executable not found. Building..."
    ./build.sh
fi

if [ ! -d "nidps_database" ]; then
    echo "Creating database directory..."
    mkdir -p nidps_database
fi

INTERFACE=${1:-eth0}
POSITIVE_IMAGE=${2:-/var/nidps/images/positive_sandbox.img}
NEGATIVE_IMAGE=${3:-/var/nidps/images/negative_sandbox.img}
DB_PATH=${4:-./nidps_database}

echo "Running NIDPS with:"
echo "  Interface: $INTERFACE"
echo "  Positive Sandbox: $POSITIVE_IMAGE"
echo "  Negative Sandbox: $NEGATIVE_IMAGE"
echo "  Database: $DB_PATH"
echo ""

./nidps "$INTERFACE" "$POSITIVE_IMAGE" "$NEGATIVE_IMAGE" "$DB_PATH"
