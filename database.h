#ifndef DATABASE_H
#define DATABASE_H

#include "drl_framework.h"
#include <string>
#include <vector>
#include <memory>
#include <mutex>

class Database {
public:
    Database(const std::string& db_path);
    ~Database();
    
    bool connect();
    void disconnect();
    
    bool store_attack_pattern(const AttackPattern& pattern);
    bool store_packet_log(std::shared_ptr<DataPacket> packet, const std::string& status);
    std::vector<AttackPattern> retrieve_patterns(const std::string& pattern_type = "");
    
    bool create_tables();
    
private:
    std::string db_path_;
    bool is_connected_;
    std::mutex db_mutex_;
    std::vector<AttackPattern> pattern_storage_;
    
    struct PacketLog {
        std::string packet_id;
        uint64_t timestamp;
        std::string status;
        double threat_score;
    };
    std::vector<PacketLog> packet_logs_;
};

#endif
