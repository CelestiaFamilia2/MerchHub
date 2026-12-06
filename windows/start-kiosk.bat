@echo off
TITLE CTU Merchandise Kiosk Launcher
color 0A
echo ====================================================
echo      Starting CTU Merchandise Kiosk Terminal...
echo ====================================================
cd /d %~dp0..
start /min node server.js
timeout /t 2 /nobreak > nul
start http://192.168.100.106:3000
echo Kiosk server is live and browser opened!
pause