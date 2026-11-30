@echo off
TITLE Placement Management System - Startup
COLOR 0A

echo =========================================================
echo   STUDENT PLACEMENT MANAGEMENT SYSTEM - WINDOWS LAUNCHER
echo =========================================================
echo.

:: 1. Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not found!
    echo Please install Node.js (v18+) from https://nodejs.org and try again.
    pause
    exit /b
)

:: 2. Backend Dependencies
if not exist "backend\node_modules\" (
    echo [1/4] Installing Backend Dependencies...
    cd backend && call npm install && cd ..
) else (
    echo [1/4] Backend dependencies already installed.
)

:: 3. Frontend Dependencies
if not exist "frontend\node_modules\" (
    echo [2/4] Installing Frontend Dependencies...
    cd frontend && call npm install && cd ..
) else (
    echo [2/4] Frontend dependencies already installed.
)

:: 4. Database Setup Prompt
echo.
echo [3/4] Setting up Database...
echo Make sure MySQL Server is running on port 3306!
echo (If you have a MySQL password, make sure it is in backend\.env under DB_PASSWORD=...)
cd backend
call node setup-db.js
cd ..

echo.
echo [4/4] Starting Backend (Port 5000) and Frontend (Port 5173)...

:: Start Backend in a separate window
start "Placement System - Backend API" cmd /k "cd /d %~dp0backend && npm run dev"

:: Start Frontend in a separate window
start "Placement System - Frontend React" cmd /k "cd /d %~dp0frontend && npm run dev"

:: Open default browser
timeout /t 3 >nul
start http://localhost:5173

echo.
echo =========================================================
echo   SYSTEM STARTED! 
echo   Frontend URL: http://localhost:5173
echo   Backend URL:  http://localhost:5000
echo   Demo Login:   admin@placement.edu / Password@123
echo =========================================================
pause

