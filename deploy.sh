#!/bin/bash

echo "NIDPS Deployment Script"
echo "======================="
echo ""

# Configuration
INSTALL_DIR="/opt/nidps"
SERVICE_NAME="nidps"
USER="nidps"

# Check if running as root
if [[ $EUID -ne 0 ]]; then
   echo "This script must be run as root for system deployment"
   echo "For local deployment, use: ./build.sh && ./run_nidps.sh"
   exit 1
fi

echo "Deploying NIDPS to production..."
echo ""

# Create system user
if ! id "$USER" &>/dev/null; then
    echo "Creating system user: $USER"
    useradd -r -s /bin/false -d $INSTALL_DIR $USER
fi

# Create directories
echo "Creating directories..."
mkdir -p $INSTALL_DIR/{bin,config,data,logs,images}
mkdir -p /var/log/nidps
mkdir -p /etc/nidps

# Build NIDPS
echo "Building NIDPS..."
if [ ! -f "nidps" ]; then
    ./build.sh
    if [ $? -ne 0 ]; then
        echo "Build failed!"
        exit 1
    fi
fi

# Install binary
echo "Installing binary..."
cp nidps $INSTALL_DIR/bin/
chmod +x $INSTALL_DIR/bin/nidps

# Install configuration
echo "Installing configuration..."
cp config.h /etc/nidps/
cat > /etc/nidps/nidps.conf << EOF
# NIDPS Configuration
INTERFACE=eth0
POSITIVE_SANDBOX_IMAGE=$INSTALL_DIR/images/positive_sandbox.img
NEGATIVE_SANDBOX_IMAGE=$INSTALL_DIR/images/negative_sandbox.img
DATABASE_PATH=$INSTALL_DIR/data
LOG_PATH=/var/log/nidps
THREAT_THRESHOLD=0.7
EOF

# Create systemd service
echo "Creating systemd service..."
cat > /etc/systemd/system/$SERVICE_NAME.service << EOF
[Unit]
Description=Network Intrusion Detection and Prevention System
After=network.target
Wants=network.target

[Service]
Type=simple
User=$USER
Group=$USER
WorkingDirectory=$INSTALL_DIR
ExecStart=$INSTALL_DIR/bin/nidps eth0 $INSTALL_DIR/images/positive_sandbox.img $INSTALL_DIR/images/negative_sandbox.img $INSTALL_DIR/data
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal
SyslogIdentifier=nidps

# Security settings
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=$INSTALL_DIR/data /var/log/nidps

[Install]
WantedBy=multi-user.target
EOF

# Set permissions
echo "Setting permissions..."
chown -R $USER:$USER $INSTALL_DIR
chown -R $USER:$USER /var/log/nidps
chmod 755 $INSTALL_DIR/bin/nidps

# Create sample sandbox images (placeholders)
echo "Creating sample sandbox images..."
dd if=/dev/zero of=$INSTALL_DIR/images/positive_sandbox.img bs=1M count=100 2>/dev/null
dd if=/dev/zero of=$INSTALL_DIR/images/negative_sandbox.img bs=1M count=100 2>/dev/null
chown $USER:$USER $INSTALL_DIR/images/*.img

# Enable and start service
echo "Enabling service..."
systemctl daemon-reload
systemctl enable $SERVICE_NAME

echo ""
echo "=========================================="
echo "NIDPS Deployed Successfully!"
echo "=========================================="
echo ""
echo "Installation directory: $INSTALL_DIR"
echo "Configuration: /etc/nidps/nidps.conf"
echo "Logs: /var/log/nidps/"
echo ""
echo "To start NIDPS:"
echo "  systemctl start $SERVICE_NAME"
echo ""
echo "To check status:"
echo "  systemctl status $SERVICE_NAME"
echo ""
echo "To view logs:"
echo "  journalctl -u $SERVICE_NAME -f"
echo ""
echo "To stop NIDPS:"
echo "  systemctl stop $SERVICE_NAME"
echo ""