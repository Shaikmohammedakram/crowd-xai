# launch_system.ps1 - Automated Localhost Orchestrator for Crowd Risk Detection AI
$host.UI.RawUI.WindowTitle = "Crowd Risk Detection AI Platform - Localhost Orchestrator"

$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ProjectDir

Clear-Host
Write-Host ""
Write-Host " ==========================================================================" -ForegroundColor Cyan
Write-Host "         CONTEXT-AWARE EXPLAINABLE AI CROWD RISK DETECTION PLATFORM       " -ForegroundColor Yellow
Write-Host "                   Real-Time Edge/Localhost Control Center                 " -ForegroundColor White
Write-Host " ==========================================================================" -ForegroundColor Cyan
Write-Host ""

function Test-PortListening($port) {
    try {
        $conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
        return ($null -ne $conns -and $conns.Count -gt 0)
    } catch {
        return $false
    }
}

function Stop-ProjectServices {
    Write-Host "`n [i] Stopping local services on ports 8000 and 5173..." -ForegroundColor Yellow
    $ports = @(8000, 5173)
    foreach ($p in $ports) {
        $conns = Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue
        foreach ($c in $conns) {
            try {
                Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
                Write-Host " [✓] Freed port $p (PID $($c.OwningProcess))" -ForegroundColor Green
            } catch {}
        }
    }
}

# 1. Start Backend if not already active
Write-Host " [1/3] Checking FastAPI Backend (Port 8000)... " -NoNewline
$backendRunning = Test-PortListening 8000

if (-not $backendRunning) {
    Write-Host "Starting backend engine..." -ForegroundColor Yellow
    $backendProcess = Start-Process -FilePath "python.exe" `
        -ArgumentList "-m uvicorn app.main:app --host 0.0.0.0 --port 8000 --app-dir backend" `
        -WorkingDirectory $ProjectDir `
        -PassThru `
        -WindowStyle Hidden
} else {
    Write-Host "Already active." -ForegroundColor Green
}

# 2. Start Frontend if not already active
Write-Host " [2/3] Checking Vite Frontend (Port 5173)... " -NoNewline
$frontendRunning = Test-PortListening 5173

if (-not $frontendRunning) {
    Write-Host "Starting UI dashboard..." -ForegroundColor Yellow
    $frontendProcess = Start-Process -FilePath "cmd.exe" `
        -ArgumentList "/c npm run dev --prefix frontend" `
        -WorkingDirectory $ProjectDir `
        -PassThru `
        -WindowStyle Hidden
} else {
    Write-Host "Already active." -ForegroundColor Green
}

# 3. Wait for services to be ready
Write-Host " [3/3] Waiting for localhost services to respond " -NoNewline
$maxWait = 25
$backendReady = $false
$frontendReady = $false

for ($i = 0; $i -lt $maxWait; $i++) {
    if (-not $backendReady) {
        $backendReady = Test-PortListening 8000
    }
    if (-not $frontendReady) {
        $frontendReady = Test-PortListening 5173
    }
    if ($backendReady -and $frontendReady) {
        break
    }
    Start-Sleep -Milliseconds 1000
    Write-Host "." -NoNewline -ForegroundColor Cyan
}
Write-Host ""

Write-Host ""
if ($backendReady -and $frontendReady) {
    Write-Host " ==========================================================================" -ForegroundColor Green
    Write-Host "  ✅ ALL SERVICES ARE RUNNING AND READY ON LOCALHOST" -ForegroundColor Green
    Write-Host " ==========================================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "  🌐 Main Dashboard UI   :  http://localhost:5173" -ForegroundColor Cyan
    Write-Host "  🔌 REST API Server      :  http://127.0.0.1:8000" -ForegroundColor Cyan
    Write-Host "  📖 Swagger API Docs     :  http://127.0.0.1:8000/docs" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  Launching default web browser to http://localhost:5173..." -ForegroundColor Yellow
    Start-Process "http://localhost:5173"
} else {
    Write-Host " [!] Server initialization took longer than expected." -ForegroundColor Yellow
    Write-Host "     Backend: $(if ($backendReady) {'READY'} else {'STARTING'})"
    Write-Host "     Frontend: $(if ($frontendReady) {'READY'} else {'STARTING'})"
    Write-Host "  Launching browser to http://localhost:5173..." -ForegroundColor Yellow
    Start-Process "http://localhost:5173"
}

Write-Host ""
Write-Host " ==========================================================================" -ForegroundColor DarkGray
Write-Host "  Keep this window open while using the platform." -ForegroundColor White
Write-Host "  Type 'q' and press Enter (or press Ctrl+C) to stop all services." -ForegroundColor White
Write-Host " ==========================================================================" -ForegroundColor DarkGray
Write-Host ""

try {
    while ($true) {
        $userInput = Read-Host "  [Enter 'q' to stop servers]"
        if ($userInput -match '^[qQ]') {
            break
        }
    }
} finally {
    Stop-ProjectServices
    Write-Host " [✓] All local services stopped. Goodbye!" -ForegroundColor Green
    Start-Sleep -Seconds 2
}
