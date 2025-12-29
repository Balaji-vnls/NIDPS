#include "drl_framework.h"
#include <random>
#include <sstream>
#include <iomanip>
#include <algorithm>
#include <cmath>
#include <chrono>

DRLFramework::DRLFramework() 
    : learning_rate_(0.001), discount_factor_(0.95), training_iterations_(0) {}

DRLFramework::~DRLFramework() {}

void DRLFramework::learn_from_sandbox(const SandboxResult& result, std::shared_ptr<DataPacket> packet, SandboxType sandbox_type) {
    if (result.is_malicious && !result.attack_patterns.empty()) {
        AttackPattern pattern;
        pattern.pattern_id = generate_pattern_id();
        pattern.pattern_type = result.attack_patterns[0];
        pattern.behaviors = result.behaviors_observed;
        pattern.severity = result.threat_level;
        pattern.timestamp = packet->timestamp;
        pattern.source_sandbox = (sandbox_type == SandboxType::POSITIVE) ? "POSITIVE" : "NEGATIVE";
        
        save_to_database(pattern);
        
        for (const auto& attack_pattern : result.attack_patterns) {
            if (pattern_weights_.find(attack_pattern) == pattern_weights_.end()) {
                pattern_weights_[attack_pattern] = 0.5;
            }
            pattern_weights_[attack_pattern] += learning_rate_ * result.threat_level;
            pattern_weights_[attack_pattern] = std::min(1.0, pattern_weights_[attack_pattern]);
        }
    }
    
    LearningState state;
    state.features = extract_features(packet, result);
    state.reward = calculate_reward(result);
    state.action_taken = result.is_malicious ? "BLOCK" : "ALLOW";
    
    update_model(state);
}

void DRLFramework::update_model(const LearningState& state) {
    experience_replay_.push_back(state);
    
    if (experience_replay_.size() > 1000) {
        experience_replay_.erase(experience_replay_.begin());
    }
    
    if (experience_replay_.size() >= 32) {
        train_model();
    }
}

double DRLFramework::predict_threat(std::shared_ptr<DataPacket> packet) {
    double threat_prediction = packet->threat_score;
    
    for (const auto& pattern : learned_patterns_) {
        if (pattern_weights_.find(pattern.pattern_type) != pattern_weights_.end()) {
            threat_prediction += pattern_weights_[pattern.pattern_type] * 0.1;
        }
    }
    
    threat_prediction = std::min(1.0, threat_prediction);
    return threat_prediction;
}

void DRLFramework::save_to_database(const AttackPattern& pattern) {
    learned_patterns_.push_back(pattern);
    
    if (learned_patterns_.size() > 10000) {
        learned_patterns_.erase(learned_patterns_.begin());
    }
}

std::vector<AttackPattern> DRLFramework::get_learned_patterns() const {
    return learned_patterns_;
}

std::vector<double> DRLFramework::extract_features(std::shared_ptr<DataPacket> packet, const SandboxResult& result) {
    std::vector<double> features;
    
    features.push_back(packet->threat_score);
    features.push_back(static_cast<double>(packet->raw_data.size()) / 1500.0);
    features.push_back(static_cast<double>(packet->dest_port) / 65535.0);
    features.push_back(result.threat_level);
    features.push_back(static_cast<double>(result.behaviors_observed.size()) / 10.0);
    features.push_back(result.system_compromise_detected ? 1.0 : 0.0);
    features.push_back(static_cast<double>(result.attack_patterns.size()) / 5.0);
    
    return features;
}

double DRLFramework::calculate_reward(const SandboxResult& result) {
    double reward = 0.0;
    
    if (result.is_malicious && result.system_compromise_detected) {
        reward = 1.0;
    } else if (result.is_malicious) {
        reward = 0.5;
    } else {
        reward = -0.1;
    }
    
    return reward;
}

void DRLFramework::train_model() {
    training_iterations_++;
    
    std::random_device rd;
    std::mt19937 gen(rd());
    std::uniform_int_distribution<> dis(0, experience_replay_.size() - 1);
    
    int batch_size = std::min(32, static_cast<int>(experience_replay_.size()));
    
    for (int i = 0; i < batch_size; ++i) {
        int idx = dis(gen);
        const auto& state = experience_replay_[idx];
        
        double target = state.reward;
        
        for (auto& pair : pattern_weights_) {
            pair.second += learning_rate_ * (target - pair.second);
        }
    }
}

std::string DRLFramework::generate_pattern_id() {
    auto now = std::chrono::system_clock::now();
    auto timestamp = std::chrono::duration_cast<std::chrono::milliseconds>(now.time_since_epoch()).count();
    
    std::random_device rd;
    std::mt19937 gen(rd());
    
    std::stringstream ss;
    ss << "PATTERN_" << std::hex << timestamp << "_" << gen();
    return ss.str();
}
