#!/bin/sh
# Tests of public/js with Playwright, on the test page of the Topology module that must be next to this module.
# Usage: ./frontend.sh [playwright arguments]
cd "$(dirname "$0")" || exit 1
exec ../icingaweb2-module-topology/frontend.sh --extension "$PWD" "$@"
