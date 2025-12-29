@echo off
echo Starting NIDPS System...
echo.

if not exist nidps.exe (
    echo NIDPS executable not found. Building...
    call build_windows.bat
    if %ERRORLEVEL% NEQ 0 (
        echo Build failed. Cannot run NIDPS.
        exit /b 1
    )
)

if not exist nidps_database mkdir nidps_database

set INTERFACE=%1
if "%INTERFACE%"=="" set INTERFACE=eth0

set POSITIVE_IMAGE=%2
if "%POSITIVE_IMAGE%"=="" set POSITIVE_IMAGE=C:\nidps\images\positive_sandbox.img

set NEGATIVE_IMAGE=%3
if "%NEGATIVE_IMAGE%"=="" set NEGATIVE_IMAGE=C:\nidps\images\negative_sandbox.img

set DB_PATH=%4
if "%DB_PATH%"=="" set DB_PATH=.\nidps_database

echo Running NIDPS with:
echo   Interface: %INTERFACE%
echo   Positive Sandbox: %POSITIVE_IMAGE%
echo   Negative Sandbox: %NEGATIVE_IMAGE%
echo   Database: %DB_PATH%
echo.

nidps.exe %INTERFACE% %POSITIVE_IMAGE% %NEGATIVE_IMAGE% %DB_PATH%
