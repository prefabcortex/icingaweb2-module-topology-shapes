#!/bin/sh
# Rector in the composer container, no PHP needed on the host.
# The parent folder is mounted as /src so Rector finds Icinga Web, ipl and Icinga DB Web.
# Usage: ./rector.sh        show what would change (dry run)
#        ./rector.sh --fix  change the files
cd "$(dirname "$0")" || exit 1

if [ "$1" = "--fix" ]; then
    shift
else
    set -- --dry-run "$@"
fi

exec docker run --rm -t -u "$(id -u):$(id -g)" \
    -v "$(cd .. && pwd)":/src:ro \
    -v "$PWD":/src/icingaweb2-module-topology-shapes \
    -w /src/icingaweb2-module-topology-shapes \
    composer:2 php -d memory_limit=1G vendor/bin/rector process "$@"
