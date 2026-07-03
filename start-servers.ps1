Write-Host "Starting Healthcare Appointment Manager..."
Write-Host ""

$backendDir = "C:\Users\DELL\OneDrive\Desktop\new\healthcare-appointment-manager\backend"
$frontendDir = "C:\Users\DELL\OneDrive\Desktop\new\healthcare-appointment-manager\frontend"

# Start backend
Write-Host "Starting backend (port 5000)..."
$bp = Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd '$backendDir'; npx ts-node-dev --respawn --transpile-only src/app.ts" -WindowStyle Normal -PassThru
Write-Host "Backend PID: $($bp.Id)"

Start-Sleep 30

# Check backend
try {
    $r = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing -TimeoutSec 5
    Write-Host "Backend: OK ($($r.Content))"
} catch {
    Write-Host "Backend: Still starting... (will continue)"
}

# Start frontend
Write-Host "Starting frontend (port 5173)..."
$fp = Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd '$frontendDir'; npx vite" -WindowStyle Normal -PassThru
Write-Host "Frontend PID: $($fp.Id)"

Start-Sleep 10

# Check frontend
try {
    $r = Invoke-WebRequest -Uri "http://localhost:5173" -UseBasicParsing -TimeoutSec 5
    Write-Host "Frontend: OK (status $($r.StatusCode))"
} catch {
    Write-Host "Frontend: Still starting..."
}

Write-Host ""
Write-Host "================================================"
Write-Host "  Backend:  http://localhost:5000"
Write-Host "  Frontend: http://localhost:5173"
Write-Host "================================================"
Write-Host ""
Write-Host "Seeded accounts:"
Write-Host "  Admin:   admin@healthcare.com / admin123"
Write-Host "  Doctor:  doctor@test.com / doctor123"
Write-Host "  Patient: patient@test.com / patient123"
Write-Host ""
Write-Host "Press any key to stop servers..."
Read-Host
Stop-Process -Id $bp.Id -Force -ErrorAction SilentlyContinue
Stop-Process -Id $fp.Id -Force -ErrorAction SilentlyContinue
Write-Host "Servers stopped."
