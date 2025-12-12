#!/usr/bin/env bash
set -euo pipefail

echo "Running migrations..."
node src/run_migrations.js

echo "Starting server..."
node src/index.js
