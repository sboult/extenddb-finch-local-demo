#!/bin/bash
set -e

cd "$(dirname "$0")"

# Stop ExtendDB server
if [ -d extenddb ]; then
  cd extenddb
  ./target/release/extenddb stop 2>/dev/null || true
  cd ..
fi

# Remove Finch/Docker containers and volumes
finch compose down -v 2>/dev/null || docker compose down -v 2>/dev/null || true

# Clean up generated files
rm -rf extenddb .env ~/.extenddb

echo "Teardown complete."
