@echo off
title CT Diagnosis Game Launcher
echo ==========================================
echo CT Diagnosis Game Launcher
echo ==========================================
echo.

:: Check if Node.js is installed
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed!
    echo Please download and install Node.js from https://nodejs.org/
    pause
    exit /b
)

:: Check if first run (node_modules missing)
IF NOT EXIST "node_modules" (
    echo [First Time Setup]
    echo Installing dependencies...
    call npm install
    
    echo Building application...
    call npm run build
)

echo.
echo Starting Game Server...
echo The browser will open automatically at http://localhost:3000
echo.

:: Open browser in 5 seconds
timeout /t 5 >nul
start http://localhost:3000

:: Start the server
call npm start

pause
