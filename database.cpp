#include "database.h"
#include <iostream>
#include <fstream>
#include <sstream>
#include <chrono>
#include <filesystem>

Database::Database(const std::string& db_path) 
    : db_path_(db_path), is_connected_(false) {}

Database::~Database() {
    disconnect();
}

bool Database::connect() {
    std::lock_guard<std::mutex> lock(db_mutex_);
    is_connected_ = true;
    return create_tables();
}

void Database::disconnect() {
    std::lock_guard<std::mutex> lock(db_mutex_);
    is_connected_ = false;
}

bool Database::create_tables() {
    try {
        std::filesystem::create_directories(db_path_);
        return true;
    } catch (const std::exception& e) {
        std::cerr << "Failed to create database directory: " << e.what() << std::endl;
        return false;
    }
}

bool Database::store_attack_pattern(const AttackPattern& pattern) {
    std::lock_guard<std::mutex> lock(db_mutex_);
    
    if (!is_connected_) {
        return false;
    }
    
    pattern_storage_.push_back(pattern);
    
    std::ofstream file(db_path_ + "/attack_patterns.log", std::ios::app);
    if (file.is_open()) {
        file << pattern.pattern_id << ","
             << pattern.pattern_type << ","
             << pattern.severity << ","
             << pattern.timestamp << ","
             << pattern.source_sandbox << "\n";
        file.close();
    }
    
    return true;
}

bool Database::store_packet_log(std::shared_ptr<DataPacket> packet, const std::string& status) {
    std::lock_guard<std::mutex> lock(db_mutex_);
    
    if (!is_connected_) {
        return false;
    }
    
    PacketLog log;
    log.packet_id = packet->packet_id;
    log.timestamp = packet->timestamp;
    log.status = status;
    log.threat_score = packet->threat_score;
    
    packet_logs_.push_back(log);
    
    std::ofstream file(db_path_ + "/packet_logs.log", std::ios::app);
    if (file.is_open()) {
        file << log.packet_id << ","
             << log.timestamp << ","
             << log.status << ","
             << log.threat_score << "\n";
        file.close();
    }
    
    return true;
}

std::vector<AttackPattern> Database::retrieve_patterns(const std::string& pattern_type) {
    std::lock_guard<std::mutex> lock(db_mutex_);
    
    if (pattern_type.empty()) {
        return pattern_storage_;
    }
    
    std::vector<AttackPattern> filtered;
    for (const auto& pattern : pattern_storage_) {
        if (pattern.pattern_type == pattern_type) {
            filtered.push_back(pattern);
        }
    }
    
    return filtered;
}
