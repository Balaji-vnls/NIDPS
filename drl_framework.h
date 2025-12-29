#ifndef DRL_FRAMEWORK_H
#define DRL_FRAMEWORK_H

#include "packet_capture.h"
#include "sandbox.h"
#include <memory>
#include <vector>
#include <string>
#include <map>

struct AttackPattern {
    std::string pattern_id;
    std::string pattern_type;
    std::vector<std::string> behaviors;
    double severity;
    uint64_t timestamp;
    std::string source_sandbox;
};

struct LearningState {
    std::vector<double> features;
    double reward;
    std::string action_taken;
};

class DRLFramework {
public:
    DRLFramework();
    ~DRLFramework();
    
    void learn_from_sandbox(const SandboxResult& result, std::shared_ptr<DataPacket> packet, SandboxType sandbox_type);
    void update_model(const LearningState& state);
    double predict_threat(std::shared_ptr<DataPacket> packet);
    void save_to_database(const AttackPattern& pattern);
    std::vector<AttackPattern> get_learned_patterns() const;
    
private:
    std::vector<AttackPattern> learned_patterns_;
    std::map<std::string, double> pattern_weights_;
    std::vector<LearningState> experience_replay_;
    double learning_rate_;
    double discount_factor_;
    int training_iterations_;
    
    std::vector<double> extract_features(std::shared_ptr<DataPacket> packet, const SandboxResult& result);
    double calculate_reward(const SandboxResult& result);
    void train_model();
    std::string generate_pattern_id();
};

#endif
