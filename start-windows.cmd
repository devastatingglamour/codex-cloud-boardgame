@echo off
setlocal
cd /d "%~dp0"
where.exe node.exe >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 24 LTS from https://nodejs.org/ and try again.
  pause
  exit /b 1
)
node -e "if(Number(process.versions.node.split('.')[0])!==24)process.exit(1)"
if errorlevel 1 (
  echo This platform requires Node.js 24.
  pause
  exit /b 1
)
if not defined HOST set "HOST=127.0.0.1"
if not defined PORT set "PORT=8787"
if not defined KINGDOM_DATA set "KINGDOM_DATA=%~dp0data"
echo Boardgame Kingdom
echo Open http://127.0.0.1:%PORT%/ in your browser once the server is ready.
echo Keep this window open while playing. Press Ctrl+C to stop.
node server.mjs
set "RESULT=%ERRORLEVEL%"
if not "%RESULT%"=="0" pause
exit /b %RESULT%
