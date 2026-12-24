@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 24 LTS to play locally. & pause & exit /b 1)
node server.mjs
if errorlevel 1 pause
