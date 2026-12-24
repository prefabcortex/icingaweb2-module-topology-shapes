#!/bin/sh
# Clones the code that PHPStan, Rector and PHPUnit need next to the module, as in a local setup.
set -e
cd "$(dirname "$0")/../.."

clone() {
    git -c advice.detachedHead=false clone -q --depth 1 --branch "$3" "https://github.com/$1/$2.git" "$2"
}

clone Icinga icingaweb2 v2.14.1
clone Icinga icinga-php-library v1.2.2
clone Icinga icinga-php-thirdparty v1.1.0
clone Icinga icingadb-web v1.5.2
# The module this one extends
clone prefabcortex icingaweb2-module-topology main
