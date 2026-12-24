#!/bin/sh
# Checks the JavaScript in public/js: ESLint, then TypeScript reads the types in its comments (JSDoc). Node runs in
# its container, node_modules only in test/lint. The rules are in test/lint. The parent folder is mounted, the
# types of the interface for extensions are in the topology module.
# Usage: ./lint.sh          check
#        ./lint.sh --fix    let ESLint fix what it can, then check
cd "$(dirname "$0")" || exit 1

if [ -z "$IN_CONTAINER" ]; then
    exec docker run --rm -u "$(id -u):$(id -g)" -v "$(cd .. && pwd)":/src:ro \
        -v "$PWD":/src/icingaweb2-module-topology-shapes -w /src/icingaweb2-module-topology-shapes \
        -e IN_CONTAINER=1 -e HOME=/tmp -e NPM_CONFIG_UPDATE_NOTIFIER=false \
        node:22-alpine sh lint.sh "$@"
fi

set -e
npm ci --prefix test/lint --no-audit --no-fund --loglevel=error
test/lint/node_modules/.bin/eslint --config test/lint/eslint.config.js "$@" public/js
exec test/lint/node_modules/.bin/tsc --project test/lint/tsconfig.json
