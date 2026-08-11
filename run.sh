#!/bin/bash

set -e

# Auto-create .env from .env.example if missing
if [ ! -f .env ]; then
  cp .env.example .env
  echo '✓ .env created from .env.example'
fi

# Check if docker is installed
if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is not installed. Please install Docker before running this script."
  exit 1
fi

# Build and start all containers
docker-compose build

docker-compose up -d

# Wait for backend healthcheck to pass (up to 60 seconds)
echo "Esperando que el backend esté listo..."
for i in {1..12}; do
  health_status=$(docker inspect --format='{{json .State.Health.Status}}' $(docker-compose ps -q backend))
  if [ "$health_status" == '"healthy"' ]; then
    echo "Backend está listo."
    break
  fi
  sleep 5
  echo "."
done

if [ "$health_status" != '"healthy"' ]; then
  echo "Backend no logró estar listo a tiempo. Revisar logs."
  exit 1
fi

# Print service accessible URL
external_ip=$(hostname -I | awk '{print $1}')
echo "
Sistema desplegado en: http://$external_ip"
