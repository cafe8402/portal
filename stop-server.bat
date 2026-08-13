@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo Stopping KSecPortal servers...

if exist ".backend.pid" (
    set /p BACKEND_PID=<".backend.pid"
    taskkill /PID !BACKEND_PID! /T /F >nul 2>&1
    if !errorlevel! equ 0 (
        echo [backend] Stopped ^(PID !BACKEND_PID!^)
    ) else (
        echo [backend] Process was not running ^(PID !BACKEND_PID!^)
    )
    del /f /q ".backend.pid" >nul 2>&1
) else (
    echo [backend] No PID file found - nothing to stop.
)

if exist ".frontend.pid" (
    set /p FRONTEND_PID=<".frontend.pid"
    taskkill /PID !FRONTEND_PID! /T /F >nul 2>&1
    if !errorlevel! equ 0 (
        echo [frontend] Stopped ^(PID !FRONTEND_PID!^)
    ) else (
        echo [frontend] Process was not running ^(PID !FRONTEND_PID!^)
    )
    del /f /q ".frontend.pid" >nul 2>&1
) else (
    echo [frontend] No PID file found - nothing to stop.
)

echo Done.
pause
