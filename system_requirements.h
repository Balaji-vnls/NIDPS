#ifndef SYSTEM_REQUIREMENTS_H
#define SYSTEM_REQUIREMENTS_H

#include <string>
#include <vector>

namespace SystemRequirements {
    
    struct Requirement {
        std::string name;
        std::string description;
        bool is_critical;
        std::string check_command;
    };
    
    const std::vector<Requirement> REQUIREMENTS = {
        {"C++17 Compiler", "GCC 7+ or MSVC 2017+", true, "g++ --version"},
        {"Network Interface", "Active network interface for packet capture", true, ""},
        {"Administrator Rights", "Required for raw packet capture", true, ""},
        {"4GB RAM", "Minimum memory for sandbox operations", false, ""},
        {"1GB Disk Space", "For database and logs", false, ""},
        {"Multi-core CPU", "Recommended for parallel processing", false, ""}
    };
    
    const std::string MIN_GCC_VERSION = "7.0";
    const std::string MIN_MSVC_VERSION = "19.10";
    const int MIN_RAM_GB = 4;
    const int MIN_DISK_GB = 1;
    
    bool check_cpp17_support();
    bool check_network_interface();
    bool check_admin_rights();
    std::string get_system_info();
}

#endif