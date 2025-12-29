@echo off
echo Checking for C++ compiler...
echo.

where g++ >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] MinGW g++ found
    g++ --version | findstr /C:"g++"
    echo.
    echo You can build NIDPS by running: build_windows.bat
    goto :end
)

where cl >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] MSVC compiler found
    cl 2>&1 | findstr /C:"Microsoft"
    echo.
    echo You can build NIDPS by running: build_windows.bat
    goto :end
)

echo [X] No C++ compiler found!
echo.
echo Please install a compiler first:
echo.
echo RECOMMENDED: Install MSYS2 from https://www.msys2.org/
echo Then run in MSYS2 terminal:
echo   pacman -Syu
echo   pacman -S mingw-w64-x86_64-gcc
echo.
echo Add C:\msys64\mingw64\bin to your PATH
echo.
echo See QUICKSTART.md for detailed instructions.

:end
pause
