@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 goto missing_node
start "" "http://127.0.0.1:4173"
node.exe "%~dp0server.cjs"
pause
exit /b
:missing_node
echo Node.js 20 or newer is required. Download: https://nodejs.org
pause
exit /b 1
