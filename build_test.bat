@echo off
echo Testing C++17 compilation...

g++ -std=c++17 -Wall -Wextra test_build.cpp -o test_build.exe 2>test_errors.txt

if %ERRORLEVEL% EQU 0 (
    echo ✓ C++17 compilation test passed
    test_build.exe
    del test_build.exe
) else (
    echo ✗ C++17 compilation test failed
    type test_errors.txt
    exit /b 1
)

echo.
echo Testing NIDPS component compilation...

g++ -std=c++17 -Wall -Wextra -c packet_capture.cpp -o test_packet.o 2>component_errors.txt

if %ERRORLEVEL% EQU 0 (
    echo ✓ Component compilation test passed
    del test_packet.o
) else (
    echo ✗ Component compilation test failed
    type component_errors.txt
    exit /b 1
)

echo.
echo All tests passed! Ready to build NIDPS.