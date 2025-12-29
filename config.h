#ifndef CONFIG_H
#define CONFIG_H

#include <string>

namespace NIDPSConfig {
    const double DEFAULT_THREAT_THRESHOLD = 0.7;
    const int MAX_PACKET_QUEUE_SIZE = 10000;
    const int SANDBOX_TIMEOUT_MS = 5000;
    const int DRL_BATCH_SIZE = 32;
    const double DRL_LEARNING_RATE = 0.001;
    const double DRL_DISCOUNT_FACTOR = 0.95;
    const int MAX_LEARNED_PATTERNS = 10000;
    const int EXPERIENCE_REPLAY_SIZE = 1000;
    
    const std::string DEFAULT_INTERFACE = "eth0";
    const std::string DEFAULT_DB_PATH = "./nidps_database";
    const std::string DEFAULT_POSITIVE_SANDBOX = "/var/nidps/images/positive_sandbox.img";
    const std::string DEFAULT_NEGATIVE_SANDBOX = "/var/nidps/images/negative_sandbox.img";
    
    const int PACKET_CAPTURE_INTERVAL_MS = 100;
    const int PROCESSING_THREAD_COUNT = 4;
}

#endif
