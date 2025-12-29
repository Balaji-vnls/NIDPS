#include "nidps_core.h"
#include <iostream>
#include <thread>
#include <chrono>
#include <csignal>

std::unique_ptr<NIDPSCore> nidps_system;

void signal_handler(int signal) {
    std::cout << "\n[MAIN] Received shutdown signal\n";
    if (nidps_system) {
        nidps_system->stop();
    }
    exit(0);
}

int main(int argc, char* argv[]) {
    std::signal(SIGINT, signal_handler);
    std::signal(SIGTERM, signal_handler);
    
    std::cout << "========================================\n";
    std::cout << "  Network Intrusion Detection and\n";
    std::cout << "  Prevention System (NIDPS)\n";
    std::cout << "  Dual Sandbox with DRL Framework\n";
    std::cout << "========================================\n\n";
    
    std::string interface_name = "eth0";
    std::string positive_sandbox_image = "/var/nidps/images/positive_sandbox.img";
    std::string negative_sandbox_image = "/var/nidps/images/negative_sandbox.img";
    std::string db_path = "./nidps_database";
    
    if (argc >= 2) {
        interface_name = argv[1];
    }
    if (argc >= 3) {
        positive_sandbox_image = argv[2];
    }
    if (argc >= 4) {
        negative_sandbox_image = argv[3];
    }
    if (argc >= 5) {
        db_path = argv[4];
    }
    
    std::cout << "[MAIN] Configuration:\n";
    std::cout << "  Network Interface: " << interface_name << "\n";
    std::cout << "  Positive Sandbox Image: " << positive_sandbox_image << "\n";
    std::cout << "  Negative Sandbox Image: " << negative_sandbox_image << "\n";
    std::cout << "  Database Path: " << db_path << "\n\n";
    
    try {
        nidps_system = std::make_unique<NIDPSCore>(
            interface_name,
            positive_sandbox_image,
            negative_sandbox_image,
            db_path
        );
        
        nidps_system->start();
        
        std::cout << "[MAIN] NIDPS is running. Press Ctrl+C to stop.\n\n";
        
        while (nidps_system->is_running()) {
            std::this_thread::sleep_for(std::chrono::seconds(1));
        }
        
    } catch (const std::exception& e) {
        std::cerr << "[ERROR] Exception: " << e.what() << "\n";
        return 1;
    }
    
    return 0;
}
