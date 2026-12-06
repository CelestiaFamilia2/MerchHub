# merch-kiosk/windows/start-kiosk.ps1
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "      Starting CTU Merchandise Kiosk (PowerShell)   " -ForegroundColor Green
Write-Host "====================================================" -ForegroundColor Cyan

# Navigate to root directory
Set-Location "$PSScriptRoot\.."

# Start Node server in a background job or window
Start-Process node "server.js"
Start-Sleep -Seconds 2

# Open browser to local network IP
Start-Process "http://192.168.100.106:3000"

Write-Host "Kiosk server is successfully running!" -ForegroundColor Yellow