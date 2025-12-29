#include "nidps_core.h"
#include "packet_capture.h"
#include "malware_detector.h"
#include "sandbox.h"
#include "drl_framework.h"
#include "database.h"
#include "config.h"
#include <iostream>

int main() {
    std::cout << "NIDPS Deployment Check\n";
    std::cout << "======================\n\n";
    
    try {
        std::cout << "Testing component initialization...\n";
        
        auto packet_capture = std::make_unique<PacketCapture>("test");
        std::cout << "✓ PacketCapture initialized\n";
        
        auto malware_detector = std::make_unique<MalwareDetector>();
        std::cout << "✓ MalwareDetector initialized\n";
        
        auto positive_sandbox = std::make_unique<Sandbox>(SandboxType::POSITIVE, "test.img");
        std::cout << "✓ Positive Sandbox initialized\n";
        
        auto negative_sandbox = std::make_unique<Sandbox>(SandboxType::NEGATIVE, "test.img");
        std::cout << "✓ Negative Sandbox initialized\n";
        
        auto drl_framework = std::make_unique<DRLFramework>();
        std::cout << "✓ DRL Framework initialized\n";
        
        auto database = std::make_unique<Database>("./test_db");
        std::cout << "✓ Database initialized\n";
        
        std::cout << "\n======================\n";
        std::cout << "All components ready!\n";
        std::cout << "NIDPS is deployable.\n";
        
        return 0;
        
    } catch (const std::exception& e) {
        std::cerr << "Error: " << e.what() << "\n";
        return 1;
    }
}