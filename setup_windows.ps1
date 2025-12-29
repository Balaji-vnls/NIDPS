# NIDPS Windows Setup Script
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  NIDPS Windows Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check for compilers
$hasGCC = $null -ne (Get-Command g++ -ErrorAction SilentlyContinue)
$hasCL = $null -ne (Get-Command cl -ErrorAction SilentlyContinue)
$hasCMake = $null -ne (Get-Command cmake -ErrorAction SilentlyContinue)

Write-Host "Checking for C++ compilers..." -ForegroundColor Yellow
Write-Host ""

if ($hasGCC) {
    Write-Host "[OK] MinGW g++ found" -ForegroundColor Green
    $gccVersion = g++ --version | Select-Object -First 1
    Write-Host "     $gccVersion" -ForegroundColor Gray
} else {
    Write-Host "[X] MinGW g++ not found" -ForegroundColor Red
}

if ($hasCL) {
    Write-Host "[OK] MSVC cl found" -ForegroundColor Green
} else {
    Write-Host "[X] MSVC cl not found" -ForegroundColor Red
}

if ($hasCMake) {
    Write-Host "[OK] CMake found" -ForegroundColor Green
    $cmakeVersion = cmake --version | Select-Object -First 1
    Write-Host "     $cmakeVersion" -ForegroundColor Gray
} else {
    Write-Host "[X] CMake not found" -ForegroundColor Red
}

Write-Host ""

if (-not $hasGCC -and -not $hasCL) {
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "  NO C++ COMPILER FOUND!" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "You need to install a C++ compiler to build NIDPS." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "RECOMMENDED: Install MinGW via MSYS2" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Quick Installation Steps:" -ForegroundColor White
    Write-Host "  1. Download MSYS2 from: https://www.msys2.org/" -ForegroundColor Gray
    Write-Host "  2. Run the installer" -ForegroundColor Gray
    Write-Host "  3. Open MSYS2 terminal and run:" -ForegroundColor Gray
    Write-Host "     pacman -Syu" -ForegroundColor Yellow
    Write-Host "     pacman -S mingw-w64-x86_64-gcc mingw-w64-x86_64-cmake" -ForegroundColor Yellow
    Write-Host "  4. Add to PATH: C:\msys64\mingw64\bin" -ForegroundColor Gray
    Write-Host "  5. Restart PowerShell and run this script again" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Alternative: Install via Chocolatey (if you have it):" -ForegroundColor White
    Write-Host "  choco install mingw cmake" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "See INSTALL_WINDOWS.md for detailed instructions." -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

Write-Host "========================================" -ForegroundColor Green
Write-Host "  Compiler found! Ready to build." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

$response = Read-Host "Do you want to build NIDPS now? (Y/N)"

if ($response -eq "Y" -or $response -eq "y") {
    Write-Host ""
    Write-Host "Building NIDPS..." -ForegroundColor Cyan
    
    if ($hasGCC) {
        Write-Host "Using MinGW g++..." -ForegroundColor Yellow
        
        if (-not (Test-Path "build")) {
            New-Item -ItemType Directory -Path "build" | Out-Null
        }
        
        Set-Location build
        
        $sourceFiles = @(
            "../main.cpp",
            "../nidps_core.cpp",
            "../packet_capture.cpp",
            "../malware_detector.cpp",
            "../sandbox.cpp",
            "../drl_framework.cpp",
            "../database.cpp"
        )
        
        $compileCmd = "g++ -std=c++17 -O3 -Wall -Wextra -I.. " + ($sourceFiles -join " ") + " -o nidps.exe"
        
        Write-Host "Executing: $compileCmd" -ForegroundColor Gray
        Invoke-Expression $compileCmd
        
        if ($LASTEXITCODE -eq 0) {
            Copy-Item "nidps.exe" ".." -Force
            Set-Location ..
            Write-Host ""
            Write-Host "========================================" -ForegroundColor Green
            Write-Host "  BUILD SUCCESSFUL!" -ForegroundColor Green
            Write-Host "========================================" -ForegroundColor Green
            Write-Host ""
            Write-Host "Executable created: nidps.exe" -ForegroundColor Cyan
            Write-Host ""
            Write-Host "To run NIDPS:" -ForegroundColor White
            Write-Host "  .\nidps.exe" -ForegroundColor Yellow
            Write-Host "  or" -ForegroundColor Gray
            Write-Host "  .\run_windows.bat" -ForegroundColor Yellow
        } else {
            Set-Location ..
            Write-Host ""
            Write-Host "Build failed. Check errors above." -ForegroundColor Red
            exit 1
        }
    } elseif ($hasCL) {
        Write-Host "Using MSVC..." -ForegroundColor Yellow
        Write-Host "Please use Developer Command Prompt for VS and run build_windows.bat" -ForegroundColor Yellow
    }
} else {
    Write-Host ""
    Write-Host "To build later, run:" -ForegroundColor White
    Write-Host "  .\build_windows.bat" -ForegroundColor Yellow
    Write-Host "  or" -ForegroundColor Gray
    Write-Host "  .\setup_windows.ps1" -ForegroundColor Yellow
}
