#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

echo "==> Pulling latest code..."
git pull

echo "==> Building containers..."
docker compose build

echo "==> Restarting services..."
docker compose up -d

echo "==> Done. Services:"
docker compose ps
