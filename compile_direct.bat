@echo off
echo Direct compilation attempt...
echo.

echo Attempting to compile with any available compiler...

g++ -std=c++17 -O3 -Wall -Wextra ^
    main.cpp ^
    nidps_core.cpp ^
    packet_capture.cpp ^
    malware_detector.cpp ^
    sandbox.cpp ^
    drl_framework.cpp ^
    database.cpp ^
    -o nidps.exe 2>build_errors.txt

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo BUILD SUCCESSFUL!
    echo ========================================
    echo Executable created: nidps.exe
    echo.
    echo To run:
    echo   nidps.exe
    echo.
) else (
    echo.
    echo ========================================
    echo BUILD FAILED
    echo ========================================
    echo.
    type build_errors.txt
    echo.
    echo Please install a C++ compiler first.
    echo See INSTALL_WINDOWS.md for instructions.
)
