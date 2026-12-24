#!/bin/sh
# PHP CS Fixer in the composer container, no PHP needed on the host. The rules are in .php-cs-fixer.dist.php.
# Usage: ./csfixer.sh        show what would change (dry run)
#        ./csfixer.sh --fix  change the files, then run ./phpcs.sh --fix to sort new imports
cd "$(dirname "$0")" || exit 1

if [ "$1" = "--fix" ]; then
    shift
else
    set -- --dry-run --diff "$@"
fi

exec docker run --rm -t -u "$(id -u):$(id -g)" \
    -v "$PWD":/app \
    -w /app \
    composer:2 php vendor/bin/php-cs-fixer fix --show-progress=none "$@"
