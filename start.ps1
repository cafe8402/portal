# KSecPortal Docker Compose PowerShell Wrapper
param (
    [string]$Action = "up"
)

switch ($Action) {
    "--build" {
        Write-Host "Building and starting KSecPortal containers..." -ForegroundColor Green
        docker-compose up -d --build
    }
    "--clean" {
        Write-Host "Cleaning up KSecPortal volumes and containers..." -ForegroundColor Yellow
        docker-compose down -v --remove-orphans
    }
    "--logs" {
        Write-Host "Tailing logs for KSecPortal..." -ForegroundColor Cyan
        docker-compose logs -f
    }
    "down" {
        Write-Host "Stopping KSecPortal..." -ForegroundColor Red
        docker-compose down
    }
    Default {
        Write-Host "Starting KSecPortal..." -ForegroundColor Green
        docker-compose up -d
    }
}
