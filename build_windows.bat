@echo off
echo Building NIDPS System for Windows...
echo.

if not exist build mkdir build
cd build

echo Checking for C++ compiler...

where g++ >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Found MinGW g++ compiler
    echo Compiling with g++...
    g++ -std=c++17 -O3 -Wall -Wextra -I.. ^
        ../main.cpp ^
        ../nidps_core.cpp ^
        ../packet_capture.cpp ^
        ../malware_detector.cpp ^
        ../sandbox.cpp ^
        ../drl_framework.cpp ^
        ../database.cpp ^
        -lws2_32 -liphlpapi ^
        -o nidps.exe
    
    if %ERRORLEVEL% EQU 0 (
        echo Build successful!
        copy nidps.exe ..\ >nul
        echo Executable: nidps.exe
    ) else (
        echo Build failed!
        exit /b 1
    )
    goto :end
)

where cl >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Found MSVC compiler
    echo Compiling with MSVC...
    cl /EHsc /std:c++17 /O2 /W4 /I.. ^
        ../main.cpp ^
        ../nidps_core.cpp ^
        ../packet_capture.cpp ^
        ../malware_detector.cpp ^
        ../sandbox.cpp ^
        ../drl_framework.cpp ^
        ../database.cpp ^
        /Fe:nidps.exe
    
    if %ERRORLEVEL% EQU 0 (
        echo Build successful!
        copy nidps.exe ..\ >nul
        echo Executable: nidps.exe
    ) else (
        echo Build failed!
        exit /b 1
    )
    goto :end
)

echo ERROR: No C++ compiler found!
echo.
echo Please install one of the following:
echo   1. MinGW-w64: https://www.mingw-w64.org/
echo   2. MSYS2 (includes MinGW): https://www.msys2.org/
echo   3. Visual Studio Build Tools: https://visualstudio.microsoft.com/downloads/
echo.
echo After installation, restart your terminal and run this script again.
exit /b 1

:end
cd ..
echo.
echo Done!
