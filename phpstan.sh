#!/bin/sh
# PHPStan in the composer container, no PHP needed on the host.
# The parent folder is mounted as /src so PHPStan finds Icinga Web, ipl and Icinga DB Web.
# Usage: ./phpstan.sh [phpstan arguments], e.g. ./phpstan.sh --generate-baseline
cd "$(dirname "$0")" || exit 1
exec docker run --rm -t -u "$(id -u):$(id -g)" \
    -v "$(cd .. && pwd)":/src:ro \
    -v "$PWD":/src/icingaweb2-module-topology-shapes \
    -w /src/icingaweb2-module-topology-shapes \
    composer:2 php -d memory_limit=1G vendor/bin/phpstan analyse "$@"
