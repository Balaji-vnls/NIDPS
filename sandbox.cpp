#include "sandbox.h"
#include <random>
#include <sstream>
#include <iomanip>
#include <thread>
#include <chrono>
#include <algorithm>

Sandbox::Sandbox(SandboxType type, const std::string& host_image_path)
    : type_(type), host_image_path_(host_image_path), is_initialized_(false) {
    
    std::random_device rd;
    std::mt19937 gen(rd());
    std::stringstream ss;
    ss << "sandbox_" << std::hex << gen();
    sandbox_id_ = ss.str();
    
    initialize_sandbox();
}

Sandbox::~Sandbox() {
    cleanup_sandbox();
}

void Sandbox::initialize_sandbox() {
    is_initialized_ = true;
}

void Sandbox::cleanup_sandbox() {
    is_initialized_ = false;
}

SandboxResult Sandbox::execute_in_sandbox(std::shared_ptr<DataPacket> packet) {
    SandboxResult result;
    result.is_malicious = false;
    result.threat_level = 0.0;
    result.system_compromise_detected = false;
    
    std::this_thread::sleep_for(std::chrono::milliseconds(50));
    
    auto behaviors = monitor_behavior(packet);
    result.behaviors_observed = behaviors;
    
    bool attack_detected = detect_system_attack(behaviors);
    result.system_compromise_detected = attack_detected;
    
    if (attack_detected) {
        result.is_malicious = true;
        result.threat_level = 0.9;
        result.attack_patterns = extract_attack_patterns(behaviors);
    } else if (!behaviors.empty()) {
        result.is_malicious = true;
        result.threat_level = 0.6;
        result.attack_patterns = extract_attack_patterns(behaviors);
    }
    
    std::stringstream report;
    report << "Sandbox Analysis Report [" << (type_ == SandboxType::POSITIVE ? "POSITIVE" : "NEGATIVE") << "]\n";
    report << "Packet ID: " << packet->packet_id << "\n";
    report << "Threat Level: " << result.threat_level << "\n";
    report << "Behaviors Observed: " << behaviors.size() << "\n";
    report << "System Compromise: " << (attack_detected ? "YES" : "NO") << "\n";
    result.analysis_report = report.str();
    
    return result;
}

void Sandbox::reset_environment() {
    cleanup_sandbox();
    initialize_sandbox();
}

std::vector<std::string> Sandbox::monitor_behavior(std::shared_ptr<DataPacket> packet) {
    std::vector<std::string> behaviors;
    
    if (packet->threat_score > 0.5) {
        behaviors.push_back("SUSPICIOUS_NETWORK_ACTIVITY");
    }
    
    if (packet->raw_data.size() > 1000) {
        behaviors.push_back("LARGE_PAYLOAD_DETECTED");
    }
    
    for (size_t i = 0; i < packet->raw_data.size() - 3; ++i) {
        if (packet->raw_data[i] == 0x90 && packet->raw_data[i+1] == 0x90) {
            behaviors.push_back("NOP_SLED_DETECTED");
            break;
        }
    }
    
    if (packet->dest_port < 1024) {
        behaviors.push_back("PRIVILEGED_PORT_ACCESS");
    }
    
    std::random_device rd;
    std::mt19937 gen(rd());
    std::uniform_real_distribution<> dis(0.0, 1.0);
    
    if (packet->threat_score > 0.7 && dis(gen) > 0.5) {
        behaviors.push_back("FILE_SYSTEM_MODIFICATION_ATTEMPT");
    }
    
    if (packet->threat_score > 0.8 && dis(gen) > 0.6) {
        behaviors.push_back("REGISTRY_MODIFICATION_ATTEMPT");
    }
    
    if (packet->threat_score > 0.75 && dis(gen) > 0.7) {
        behaviors.push_back("PROCESS_INJECTION_ATTEMPT");
    }
    
    return behaviors;
}

bool Sandbox::detect_system_attack(const std::vector<std::string>& behaviors) {
    std::vector<std::string> critical_behaviors = {
        "FILE_SYSTEM_MODIFICATION_ATTEMPT",
        "REGISTRY_MODIFICATION_ATTEMPT",
        "PROCESS_INJECTION_ATTEMPT",
        "PRIVILEGE_ESCALATION_ATTEMPT"
    };
    
    for (const auto& behavior : behaviors) {
        if (std::find(critical_behaviors.begin(), critical_behaviors.end(), behavior) != critical_behaviors.end()) {
            return true;
        }
    }
    
    return behaviors.size() >= 3;
}

std::vector<std::string> Sandbox::extract_attack_patterns(const std::vector<std::string>& behaviors) {
    std::vector<std::string> patterns;
    
    for (const auto& behavior : behaviors) {
        if (behavior == "NOP_SLED_DETECTED") {
            patterns.push_back("BUFFER_OVERFLOW_PATTERN");
        } else if (behavior == "FILE_SYSTEM_MODIFICATION_ATTEMPT") {
            patterns.push_back("RANSOMWARE_PATTERN");
        } else if (behavior == "PROCESS_INJECTION_ATTEMPT") {
            patterns.push_back("CODE_INJECTION_PATTERN");
        } else if (behavior == "REGISTRY_MODIFICATION_ATTEMPT") {
            patterns.push_back("PERSISTENCE_MECHANISM_PATTERN");
        } else {
            patterns.push_back("GENERIC_MALICIOUS_PATTERN");
        }
    }
    
    return patterns;
}

std::shared_ptr<DataPacket> Sandbox::clean_packet(std::shared_ptr<DataPacket> packet) {
    auto cleaned = std::make_shared<DataPacket>(*packet);
    
    for (size_t i = 0; i < cleaned->raw_data.size() - 3; ++i) {
        if (cleaned->raw_data[i] == 0x90 && cleaned->raw_data[i+1] == 0x90) {
            cleaned->raw_data[i] = 0x00;
            cleaned->raw_data[i+1] = 0x00;
        }
    }
    
    cleaned->is_malicious = false;
    cleaned->threat_score = 0.0;
    
    return cleaned;
}

SandboxOrchestrator::SandboxOrchestrator(const std::string& positive_image, const std::string& negative_image) {}

SandboxOrchestrator::~SandboxOrchestrator() {}

SandboxResult SandboxOrchestrator::orchestrate_analysis(std::shared_ptr<DataPacket> packet, Sandbox* sandbox) {
    auto result = sandbox->execute_in_sandbox(packet);
    
    if (!result.behaviors_observed.empty()) {
        log_behavior(packet->packet_id, result.behaviors_observed);
    }
    
    return result;
}

void SandboxOrchestrator::log_behavior(const std::string& packet_id, const std::vector<std::string>& behaviors) {
    behavior_database_[packet_id] = behaviors;
}
