@echo off
title Shubh Calendar 2027 Launcher
echo Starting Shubh Calendar 2027 (Backend + Frontend)...
start "Shubh Calendar Backend (Port 5000)" cmd /k "cd /d %~dp0backend && node server.js"
timeout /t 2 /nobreak >nul
start "Shubh Calendar Frontend (Port 5173)" cmd /k "cd /d %~dp0frontend && npm.cmd run dev"
timeout /t 3 /nobreak >nul
start http://localhost:5173
echo Both servers launched! Keep those two terminal windows open while using the app.
