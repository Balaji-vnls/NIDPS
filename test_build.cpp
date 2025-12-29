#include <iostream>
#include <memory>

// Test minimal compilation
int main() {
    std::cout << "NIDPS Build Test\n";
    std::cout << "C++17 features test:\n";
    
    // Test auto
    auto value = 42;
    std::cout << "Auto: " << value << "\n";
    
    // Test smart pointers
    auto ptr = std::make_unique<int>(100);
    std::cout << "Smart pointer: " << *ptr << "\n";
    
    // Test structured bindings (C++17)
    std::pair<int, std::string> data{1, "test"};
    auto [id, name] = data;
    std::cout << "Structured binding: " << id << ", " << name << "\n";
    
    std::cout << "Build test successful!\n";
    return 0;
}