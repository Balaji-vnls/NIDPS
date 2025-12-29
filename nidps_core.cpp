#include "nidps_core.h"
#include <thread>
#include <iostream>

NIDPSCore::NIDPSCore(const std::string& interface_name,
                     const std::string& positive_sandbox_image,
                     const std::string& negative_sandbox_image,
                     const std::string& db_path)
    : is_running_(false) {
    
    packet_capture_ = std::make_unique<PacketCapture>(interface_name);
    malware_detector_ = std::make_unique<MalwareDetector>();
    positive_sandbox_ = std::make_unique<Sandbox>(SandboxType::POSITIVE, positive_sandbox_image);
    negative_sandbox_ = std::make_unique<Sandbox>(SandboxType::NEGATIVE, negative_sandbox_image);
    orchestrator_ = std::make_unique<SandboxOrchestrator>(positive_sandbox_image, negative_sandbox_image);
    drl_framework_ = std::make_unique<DRLFramework>();
    database_ = std::make_unique<Database>(db_path);
    
    database_->connect();
}

NIDPSCore::~NIDPSCore() {
    stop();
}

void NIDPSCore::start() {
    is_running_ = true;
    
    packet_capture_->set_packet_handler([this](std::shared_ptr<DataPacket> packet) {
        this->packet_handler(packet);
    });
    
    packet_capture_->start_capture();
    
    std::thread processing_thread(&NIDPSCore::processing_loop, this);
    processing_thread.detach();
    
    std::cout << "[NIDPS] System started successfully\n";
}

void NIDPSCore::stop() {
    is_running_ = false;
    queue_cv_.notify_all();
    packet_capture_->stop_capture();
    std::cout << "[NIDPS] System stopped\n";
}

void NIDPSCore::packet_handler(std::shared_ptr<DataPacket> packet) {
    std::lock_guard<std::mutex> lock(queue_mutex_);
    packet_queue_.push(packet);
    queue_cv_.notify_one();
}

void NIDPSCore::processing_loop() {
    while (is_running_) {
        std::shared_ptr<DataPacket> packet;
        
        {
            std::unique_lock<std::mutex> lock(queue_mutex_);
            queue_cv_.wait(lock, [this] { return !packet_queue_.empty() || !is_running_; });
            
            if (!is_running_ && packet_queue_.empty()) {
                break;
            }
            
            if (!packet_queue_.empty()) {
                packet = packet_queue_.front();
                packet_queue_.pop();
            }
        }
        
        if (packet) {
            process_packet(packet);
        }
    }
}

void NIDPSCore::process_packet(std::shared_ptr<DataPacket> packet) {
    std::cout << "[NIDPS] Processing packet: " << packet->packet_id << "\n";
    
    bool initial_detection = malware_detector_->detect_malware(packet);
    
    if (initial_detection) {
        std::cout << "[NIDPS] Malware detected in packet " << packet->packet_id 
                  << " (Threat Score: " << packet->threat_score << ")\n";
        std::cout << "[NIDPS] Sending to POSITIVE sandbox...\n";
        
        auto positive_result = orchestrator_->orchestrate_analysis(packet, positive_sandbox_.get());
        
        if (positive_result.is_malicious) {
            std::cout << "[NIDPS] POSITIVE sandbox confirmed malware\n";
            std::cout << "[NIDPS] System compromise detected: " 
                      << (positive_result.system_compromise_detected ? "YES" : "NO") << "\n";
            
            drl_framework_->learn_from_sandbox(positive_result, packet, SandboxType::POSITIVE);
            
            for (const auto& pattern : positive_result.attack_patterns) {
                std::cout << "[NIDPS] Attack pattern identified: " << pattern << "\n";
            }
            
            auto cleaned_packet = clean_malicious_packet(packet);
            
            std::cout << "[NIDPS] Sending cleaned packet to NEGATIVE sandbox for verification...\n";
            auto negative_result = orchestrator_->orchestrate_analysis(cleaned_packet, negative_sandbox_.get());
            
            if (negative_result.is_malicious) {
                std::cout << "[NIDPS] NEGATIVE sandbox detected false negative - cleaning again\n";
                drl_framework_->learn_from_sandbox(negative_result, cleaned_packet, SandboxType::NEGATIVE);
                cleaned_packet = clean_malicious_packet(cleaned_packet);
            } else {
                std::cout << "[NIDPS] NEGATIVE sandbox verification passed\n";
            }
            
            database_->store_packet_log(packet, "CLEANED_AND_DELIVERED");
            send_to_host_system(cleaned_packet);
        }
    } else {
        std::cout << "[NIDPS] No initial malware detected, sending to NEGATIVE sandbox...\n";
        
        auto negative_result = orchestrator_->orchestrate_analysis(packet, negative_sandbox_.get());
        
        if (negative_result.is_malicious) {
            std::cout << "[NIDPS] NEGATIVE sandbox detected false negative!\n";
            drl_framework_->learn_from_sandbox(negative_result, packet, SandboxType::NEGATIVE);
            
            auto cleaned_packet = clean_malicious_packet(packet);
            database_->store_packet_log(packet, "FALSE_NEGATIVE_CLEANED");
            send_to_host_system(cleaned_packet);
        } else {
            std::cout << "[NIDPS] Packet verified clean\n";
            database_->store_packet_log(packet, "CLEAN_DELIVERED");
            send_to_host_system(packet);
        }
    }
}

std::shared_ptr<DataPacket> NIDPSCore::clean_malicious_packet(std::shared_ptr<DataPacket> packet) {
    auto cleaned = std::make_shared<DataPacket>(*packet);
    
    for (size_t i = 0; i < cleaned->raw_data.size() - 3; ++i) {
        if (cleaned->raw_data[i] == 0x90 && cleaned->raw_data[i+1] == 0x90) {
            cleaned->raw_data[i] = 0x00;
            cleaned->raw_data[i+1] = 0x00;
        }
    }
    
    for (size_t i = 0; i < cleaned->raw_data.size() - 1; ++i) {
        if (cleaned->raw_data[i] == 0xFF && cleaned->raw_data[i+1] == 0xFF) {
            cleaned->raw_data[i] = 0x00;
            cleaned->raw_data[i+1] = 0x00;
        }
    }
    
    cleaned->is_malicious = false;
    cleaned->threat_score = 0.0;
    
    std::cout << "[NIDPS] Packet cleaned successfully\n";
    return cleaned;
}

void NIDPSCore::send_to_host_system(std::shared_ptr<DataPacket> packet) {
    std::cout << "[NIDPS] Delivering packet " << packet->packet_id << " to host system\n";
    std::cout << "[NIDPS] Packet details: " << packet->source_ip << ":" << packet->source_port 
              << " -> " << packet->dest_ip << ":" << packet->dest_port << "\n";
}
