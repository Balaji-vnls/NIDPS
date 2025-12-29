# NIDPS Deployment Guide

## Production Deployment Options

### Option 1: System Service (Linux)

**Prerequisites:**
- Linux system with systemd
- Root access
- Network interface access

**Steps:**
```bash
# 1. Install dependencies
sudo ./install_dependencies.sh

# 2. Build NIDPS
./build.sh

# 3. Deploy as system service
sudo ./deploy.sh

# 4. Start service
sudo systemctl start nidps
sudo systemctl status nidps
```

**Service Management:**
```bash
# View logs
sudo journalctl -u nidps -f

# Stop service
sudo systemctl stop nidps

# Restart service
sudo systemctl restart nidps

# Disable service
sudo systemctl disable nidps
```

### Option 2: Docker Deployment

**Prerequisites:**
- Docker and Docker Compose installed
- Privileged container access (for network capture)

**Steps:**
```bash
# 1. Build and run with Docker Compose
cd docker
docker-compose up -d

# 2. View logs
docker-compose logs -f nidps

# 3. Stop
docker-compose down
```

**Manual Docker:**
```bash
# Build image
docker build -f docker/Dockerfile -t nidps:latest .

# Run container
docker run -d --name nidps-system \
  --network host \
  --privileged \
  -v $(pwd)/nidps_database:/app/nidps_database \
  nidps:latest
```

### Option 3: Standalone Deployment

**For development/testing:**
```bash
# 1. Install compiler
./install_dependencies.sh  # Linux/Mac
# or follow QUICKSTART.md for Windows

# 2. Build
./build.sh  # Linux/Mac
build_windows.bat  # Windows

# 3. Run
./run_nidps.sh eth0  # Linux/Mac
run_windows.bat  # Windows
```

## Configuration

### Environment Variables

```bash
export NIDPS_INTERFACE=eth0
export NIDPS_POSITIVE_IMAGE=/path/to/positive.img
export NIDPS_NEGATIVE_IMAGE=/path/to/negative.img
export NIDPS_DATABASE=/path/to/database
export NIDPS_LOG_LEVEL=INFO
```

### Configuration File

Edit `/etc/nidps/nidps.conf`:
```ini
INTERFACE=eth0
POSITIVE_SANDBOX_IMAGE=/opt/nidps/images/positive_sandbox.img
NEGATIVE_SANDBOX_IMAGE=/opt/nidps/images/negative_sandbox.img
DATABASE_PATH=/opt/nidps/data
LOG_PATH=/var/log/nidps
THREAT_THRESHOLD=0.7
```

## Security Considerations

### Network Permissions
- Requires raw socket access for packet capture
- Run with appropriate privileges (CAP_NET_RAW)
- Consider using dedicated network interface

### Sandbox Security
- Sandbox images should be isolated
- Regular updates of sandbox environments
- Monitor sandbox resource usage

### Database Security
- Secure database directory permissions
- Regular backups of attack pattern data
- Consider encryption for sensitive data

## Monitoring

### System Metrics
```bash
# CPU and memory usage
top -p $(pgrep nidps)

# Network interface statistics
cat /proc/net/dev

# Disk usage
du -sh /opt/nidps/data
```

### Application Logs
```bash
# Real-time logs
tail -f /var/log/nidps/nidps.log

# System journal
journalctl -u nidps --since "1 hour ago"

# Error logs
grep ERROR /var/log/nidps/nidps.log
```

## Performance Tuning

### System Limits
```bash
# Increase file descriptors
echo "nidps soft nofile 65536" >> /etc/security/limits.conf
echo "nidps hard nofile 65536" >> /etc/security/limits.conf

# Network buffer sizes
echo 'net.core.rmem_max = 134217728' >> /etc/sysctl.conf
echo 'net.core.wmem_max = 134217728' >> /etc/sysctl.conf
```

### Application Tuning
Edit `config.h`:
```cpp
const int MAX_PACKET_QUEUE_SIZE = 50000;  // Increase for high traffic
const int PROCESSING_THREAD_COUNT = 8;    // Match CPU cores
const double DRL_LEARNING_RATE = 0.0001;  // Adjust learning speed
```

## Troubleshooting

### Common Issues

**Permission Denied:**
```bash
# Check network permissions
sudo setcap cap_net_raw+ep ./nidps

# Or run as root (not recommended for production)
sudo ./nidps
```

**High CPU Usage:**
- Reduce packet queue size
- Increase processing threads
- Optimize sandbox timeout

**Memory Leaks:**
- Monitor with valgrind in development
- Check pattern storage limits
- Review experience replay size

**Network Interface Not Found:**
```bash
# List available interfaces
ip link show

# Check interface status
ip addr show eth0
```

## Backup and Recovery

### Database Backup
```bash
# Create backup
tar -czf nidps_backup_$(date +%Y%m%d).tar.gz /opt/nidps/data

# Restore backup
tar -xzf nidps_backup_20231215.tar.gz -C /
```

### Configuration Backup
```bash
# Backup configuration
cp -r /etc/nidps /backup/nidps_config_$(date +%Y%m%d)
```

## Scaling

### Horizontal Scaling
- Deploy multiple NIDPS instances
- Use load balancer for traffic distribution
- Shared database for pattern learning

### Vertical Scaling
- Increase CPU cores and memory
- Use faster storage (SSD)
- Optimize network interface buffers

## Compliance

### Logging Requirements
- All packet processing logged
- Attack patterns stored with timestamps
- Audit trail for security events

### Data Retention
- Configure log rotation
- Archive old attack patterns
- Comply with data protection regulations

## Support

### Health Checks
```bash
# Service status
systemctl is-active nidps

# Process check
pgrep -f nidps

# Port check
netstat -tulpn | grep nidps
```

### Diagnostics
```bash
# Run deployment check
./deployment_check

# Test build
./build_test.bat  # Windows
./test_build.sh   # Linux
```

For issues, check:
1. System logs: `journalctl -u nidps`
2. Application logs: `/var/log/nidps/`
3. Build errors: Check compiler version and dependencies
4. Network issues: Verify interface and permissions