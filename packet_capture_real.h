#ifndef PACKET_CAPTURE_REAL_H
#define PACKET_CAPTURE_REAL_H

#include "packet_capture.h"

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
    
#ifdef _WIN32
    void capture_loop_windows();
#else
    void capture_loop_linux();
#endif
    
    void capture_loop_simulation();
    std::shared_ptr<DataPacket> parse_real_packet(const uint8_t* data, size_t length);
    std::shared_ptr<DataPacket> generate_realistic_packet();
    std::shared_ptr<DataPacket> parse_packet(const uint8_t* data, size_t length);
    
    std::string ip_to_string(uint32_t ip);
    std::string generate_external_ip();
};

#endif