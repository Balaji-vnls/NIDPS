#ifndef PACKET_CAPTURE_H
#define PACKET_CAPTURE_H

#include <string>
#include <vector>
#include <cstdint>
#include <memory>
#include <functional>

struct DataPacket {
    std::vector<uint8_t> raw_data;
    std::string source_ip;
    std::string dest_ip;
    uint16_t source_port;
    uint16_t dest_port;
    std::string protocol;
    uint64_t timestamp;
    std::string packet_id;
    bool is_malicious;
    double threat_score;
};

class PacketCapture {
public:
    PacketCapture(const std::string& interface_name);
    ~PacketCapture();
    
    void start_capture();
    void stop_capture();
    void set_packet_handler(std::function<void(std::shared_ptr<DataPacket>)> handler);
    
private:
    std::string interface_name_;
    bool is_running_;
    std::function<void(std::shared_ptr<DataPacket>)> packet_handler_;
    
    void capture_loop();
    bool try_real_capture();
    
#ifdef _WIN32
    bool try_real_capture_windows();
#else
    bool try_real_capture_linux();
#endif
    
    void capture_loop_simulation();
    std::shared_ptr<DataPacket> parse_real_packet(const uint8_t* data, size_t length);
    std::shared_ptr<DataPacket> generate_realistic_packet();
    std::shared_ptr<DataPacket> parse_packet(const uint8_t* data, size_t length);
    
    std::string ip_to_string(uint32_t ip);
};

#endif
