#!/bin/sh
# PHP_CodeSniffer in the composer container, no PHP needed on the host. The rules are in phpcs.xml.
# Usage: ./phpcs.sh [phpcs arguments]        check, e.g. ./phpcs.sh -s (shows the rule names)
#        ./phpcs.sh --fix [phpcbf arguments] fix what can be fixed
cd "$(dirname "$0")" || exit 1

tool=phpcs
if [ "$1" = "--fix" ]; then
    tool=phpcbf
    shift
fi

exec docker run --rm -t -u "$(id -u):$(id -g)" \
    -v "$PWD":/app \
    -w /app \
    composer:2 php vendor/bin/$tool "$@"
