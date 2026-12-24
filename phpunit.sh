#!/bin/sh
# PHPUnit in the composer container, no PHP needed on the host.
# The parent folder is mounted as /src so the tests find ipl.
# Usage: ./phpunit.sh [phpunit arguments], e.g. ./phpunit.sh --filter ShapesTest
cd "$(dirname "$0")" || exit 1
exec docker run --rm -t -u "$(id -u):$(id -g)" \
    -v "$(cd .. && pwd)":/src:ro \
    -v "$PWD":/src/icingaweb2-module-topology-shapes \
    -w /src/icingaweb2-module-topology-shapes \
    composer:2 php vendor/bin/phpunit "$@"
