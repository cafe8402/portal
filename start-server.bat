@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ============================================
echo   KSecPortal - Starting servers in background
echo ============================================

if exist ".backend.pid" (
    set /p OLD_BACKEND_PID=<".backend.pid"
    tasklist /FI "PID eq !OLD_BACKEND_PID!" | find "!OLD_BACKEND_PID!" >nul
    if !errorlevel! equ 0 (
        echo [backend] Already running ^(PID !OLD_BACKEND_PID!^). Run stop-server.bat first to restart.
        goto :check_frontend
    )
)
:check_frontend
if exist ".frontend.pid" (
    set /p OLD_FRONTEND_PID=<".frontend.pid"
    tasklist /FI "PID eq !OLD_FRONTEND_PID!" | find "!OLD_FRONTEND_PID!" >nul
    if !errorlevel! equ 0 (
        echo [frontend] Already running ^(PID !OLD_FRONTEND_PID!^). Run stop-server.bat first to restart.
    )
)

if not exist "node_modules" (
    echo [frontend] Installing dependencies, this may take a minute...
    call npm install
)

if not exist "server\node_modules" (
    echo [backend] Installing dependencies, this may take a minute...
    pushd server
    call npm install
    popd
)

if not exist "server\.env" (
    echo [backend] Creating server\.env from .env.example...
    copy /Y "server\.env.example" "server\.env" >nul
)

echo [backend] Starting on http://localhost:8080 ...
powershell -NoProfile -Command "$p = Start-Process -FilePath 'node' -ArgumentList 'index.js' -WorkingDirectory '%~dp0server' -WindowStyle Hidden -RedirectStandardOutput '%~dp0server\backend.log' -RedirectStandardError '%~dp0server\backend-error.log' -PassThru; $p.Id | Out-File -Encoding ascii '%~dp0.backend.pid'"

echo [frontend] Starting on http://localhost:3001 ...
powershell -NoProfile -Command "$p = Start-Process -FilePath 'node' -ArgumentList 'node_modules\vite\bin\vite.js','--port=3001','--host=0.0.0.0' -WorkingDirectory '%~dp0' -WindowStyle Hidden -RedirectStandardOutput '%~dp0frontend.log' -RedirectStandardError '%~dp0frontend-error.log' -PassThru; $p.Id | Out-File -Encoding ascii '%~dp0.frontend.pid'"

ping -n 3 127.0.0.1 >nul

echo.
echo ============================================
echo   Servers are running in the background.
echo   You can close this window - they will keep running.
echo.
echo   Backend:   http://localhost:8080
echo   Frontend:  http://localhost:3001
echo.
echo   Logs:  server\backend.log , frontend.log
echo   Stop:  run stop-server.bat
echo ============================================
pause
