#!/bin/bash
# KSecPortal Docker Compose CLI Wrapper
set -e

COMMAND=${1:-"up"}

case $COMMAND in
  "--build")
    echo "Building and starting KSecPortal containers..."
    docker-compose up -d --build
    ;;
  "--clean")
    echo "Cleaning up KSecPortal volumes and containers..."
    docker-compose down -v --remove-orphans
    ;;
  "--logs")
    echo "Tailing logs for KSecPortal..."
    docker-compose logs -f
    ;;
  "up"|"start")
    echo "Starting KSecPortal..."
    docker-compose up -d
    ;;
  "down"|"stop")
    echo "Stopping KSecPortal..."
    docker-compose down
    ;;
  *)
    echo "Usage: ./start.sh [--build | --clean | --logs | up | down]"
    exit 1
    ;;
esac
