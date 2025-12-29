FROM ubuntu:22.04

# Install dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    cmake \
    git \
    libpcap-dev \
    && rm -rf /var/lib/apt/lists/*

# Create app directory
WORKDIR /app

# Copy source code
COPY . .

# Build NIDPS
RUN mkdir -p build && cd build && \
    cmake .. && \
    make -j$(nproc)

# Create runtime user
RUN useradd -m -s /bin/bash nidps

# Create directories
RUN mkdir -p /app/nidps_database /app/logs && \
    chown -R nidps:nidps /app

# Switch to runtime user
USER nidps

# Expose any ports if needed
# EXPOSE 8080

# Set entrypoint
ENTRYPOINT ["./build/nidps"]
CMD ["eth0", "/app/images/positive.img", "/app/images/negative.img", "/app/nidps_database"]