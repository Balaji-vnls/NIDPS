#ifndef SANDBOX_H
#define SANDBOX_H

#include "packet_capture.h"
#include <memory>
#include <string>
#include <vector>
#include <map>

enum class SandboxType {
    POSITIVE,
    NEGATIVE
};

struct SandboxResult {
    bool is_malicious;
    double threat_level;
    std::vector<std::string> attack_patterns;
    std::vector<std::string> behaviors_observed;
    bool system_compromise_detected;
    std::string analysis_report;
};

class Sandbox {
public:
    Sandbox(SandboxType type, const std::string& host_image_path);
    ~Sandbox();
    
    SandboxResult execute_in_sandbox(std::shared_ptr<DataPacket> packet);
    void reset_environment();
    SandboxType get_type() const { return type_; }
    
private:
    SandboxType type_;
    std::string host_image_path_;
    std::string sandbox_id_;
    bool is_initialized_;
    
    void initialize_sandbox();
    void cleanup_sandbox();
    std::vector<std::string> monitor_behavior(std::shared_ptr<DataPacket> packet);
    bool detect_system_attack(const std::vector<std::string>& behaviors);
    std::vector<std::string> extract_attack_patterns(const std::vector<std::string>& behaviors);
    std::shared_ptr<DataPacket> clean_packet(std::shared_ptr<DataPacket> packet);
};

class SandboxOrchestrator {
public:
    SandboxOrchestrator(const std::string& positive_image, const std::string& negative_image);
    ~SandboxOrchestrator();
    
    SandboxResult orchestrate_analysis(std::shared_ptr<DataPacket> packet, Sandbox* sandbox);
    
private:
    std::map<std::string, std::vector<std::string>> behavior_database_;
    
    void log_behavior(const std::string& packet_id, const std::vector<std::string>& behaviors);
};

#endif
