#!/bin/sh
# Composer in its container, no PHP needed on the host.
# Usage: ./composer.sh [composer arguments], e.g. ./composer.sh install or ./composer.sh audit --locked
cd "$(dirname "$0")" || exit 1
exec docker run --rm -t -u "$(id -u):$(id -g)" \
    -v "$PWD":/app \
    -w /app \
    composer:2 composer "$@"
