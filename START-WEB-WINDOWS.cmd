@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Install Node.js 24 or newer, then run this file again.
 pause
 exit /b 1
)
if not exist "data\erp.sqlite" (
 node setup.mjs
 if errorlevel 1 (
  pause
  exit /b 1
 )
)
echo Keep this window open. Open http://127.0.0.1:4173 in your browser.
node start-web.mjs
pause
