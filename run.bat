@echo off
cd /d "C:\Users\DELL\OneDrive\Desktop\new\healthcare-appointment-manager\backend"
start "Backend" cmd /c "npx ts-node-dev --respawn --transpile-only src/app.ts"
echo Backend starting on port 5000...
timeout /t 60 /nobreak >nul
cd /d "C:\Users\DELL\OneDrive\Desktop\new\healthcare-appointment-manager\frontend"
start "Frontend" cmd /c "npx vite"
echo Frontend starting on port 5173...
timeout /t 15 /nobreak >nul
echo.
echo ================================================
echo   Backend:  http://localhost:5000
echo   Frontend: http://localhost:5173
echo ================================================
echo.
echo Seeded accounts:
echo   Admin:   admin@healthcare.com / admin123
echo   Doctor:  doctor@test.com / doctor123
echo   Patient: patient@test.com / patient123
echo.
pause
