@echo off
title Stop Crowd Risk AI Services
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "& { Write-Host 'Stopping Crowd Risk AI services on ports 8000 and 5173...' -ForegroundColor Yellow; @(8000, 5173) | ForEach-Object { $conns = Get-NetTCPConnection -LocalPort $_ -State Listen -ErrorAction SilentlyContinue; foreach ($c in $conns) { try { Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue; Write-Host ('[✓] Freed port ' + $_ + ' (PID ' + $c.OwningProcess + ')') -ForegroundColor Green; } catch {} } }; Write-Host '[✓] All services successfully stopped.' -ForegroundColor Green; Start-Sleep -Seconds 2; }"
