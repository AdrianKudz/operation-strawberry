@echo off
cd /d "%~dp0"
where py >nul 2>&1 && (py -3 phone_server.py & goto end)
where python >nul 2>&1 && (python phone_server.py & goto end)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Serve-Game.ps1"
:end
pause
