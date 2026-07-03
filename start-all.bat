@echo off
title Healthcare Appointment Manager

echo ================================================
echo  Healthcare Appointment Manager
echo ================================================
echo.

:: Kill any existing node processes
echo Stopping any existing servers...
taskkill /f /im node.exe >nul 2>&1
timeout /t 3 /nobreak >nul

:: Start Backend
echo [1/2] Starting Backend (port 5000)...
start "Backend - Healthcare App" cmd /k "cd /d "C:\Users\DELL\OneDrive\Desktop\new\healthcare-appointment-manager\backend" && echo Backend server starting... && npx ts-node-dev --respawn --transpile-only src/app.ts"

:: Wait for backend to initialize
echo Waiting for backend to start (MongoDB binary download may take a while)...
timeout /t 60 /nobreak >nul

:: Check backend
echo Checking backend...
powershell -Command "try { $r = Invoke-WebRequest -Uri 'http://localhost:5000/api/health' -UseBasicParsing -TimeoutSec 5; Write-Host 'Backend: OK -' $r.Content } catch { Write-Host 'Backend: Still starting...' }"

:: Start Frontend
echo [2/2] Starting Frontend (port 5173)...
start "Frontend - Healthcare App" cmd /k "cd /d "C:\Users\DELL\OneDrive\Desktop\new\healthcare-appointment-manager\frontend" && echo Frontend server starting... && npx vite"

:: Wait for frontend
timeout /t 15 /nobreak >nul

:: Check frontend
powershell -Command "try { $r = Invoke-WebRequest -Uri 'http://localhost:5173' -UseBasicParsing -TimeoutSec 5; Write-Host 'Frontend: OK (status' $r.StatusCode ')' } catch { Write-Host 'Frontend: Still starting...' }"

echo.
echo ================================================
echo  Both servers should now be running!
echo.
echo  Backend:  http://localhost:5000
echo  Frontend: http://localhost:5173
echo ================================================
echo.
echo  Seeded Accounts:
echo  Admin:   admin@healthcare.com / admin123
echo  Doctor:  doctor@test.com / doctor123
echo  Patient: patient@test.com / patient123
echo.
echo  Press any key to close this window (servers will continue running)
pause >nul
