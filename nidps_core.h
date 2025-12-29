#ifndef NIDPS_CORE_H
#define NIDPS_CORE_H

#include "packet_capture.h"
#include "malware_detector.h"
#include "sandbox.h"
#include "drl_framework.h"
#include "database.h"
#include <memory>
#include <queue>
#include <mutex>
#include <condition_variable>
#include <atomic>

class NIDPSCore {
public:
    NIDPSCore(const std::string& interface_name, 
              const std::string& positive_sandbox_image,
              const std::string& negative_sandbox_image,
              const std::string& db_path);
    ~NIDPSCore();
    
    void start();
    void stop();
    bool is_running() const { return is_running_; }
    
private:
    std::unique_ptr<PacketCapture> packet_capture_;
    std::unique_ptr<MalwareDetector> malware_detector_;
    std::unique_ptr<Sandbox> positive_sandbox_;
    std::unique_ptr<Sandbox> negative_sandbox_;
    std::unique_ptr<SandboxOrchestrator> orchestrator_;
    std::unique_ptr<DRLFramework> drl_framework_;
    std::unique_ptr<Database> database_;
    
    std::queue<std::shared_ptr<DataPacket>> packet_queue_;
    std::mutex queue_mutex_;
    std::condition_variable queue_cv_;
    std::atomic<bool> is_running_;
    
    void packet_handler(std::shared_ptr<DataPacket> packet);
    void processing_loop();
    void process_packet(std::shared_ptr<DataPacket> packet);
    std::shared_ptr<DataPacket> clean_malicious_packet(std::shared_ptr<DataPacket> packet);
    void send_to_host_system(std::shared_ptr<DataPacket> packet);
};

#endif
