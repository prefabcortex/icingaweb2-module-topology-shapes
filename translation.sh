#!/bin/sh
# Keeps the translations in application/locale in line with the code. Uses gettext with the same keywords
# as Icinga's translation module ("icingacli translation refresh/compile").
# Usage: ./translation.sh           update the .po of each locale from the code, compile the .mo
#        ./translation.sh fr_FR     the same for one locale, adds it if it is new
#        ./translation.sh --check   fail if a locale misses a text, has an old one or an outdated .mo
cd "$(dirname "$0")" || exit 1

# Runs itself again in a small container with gettext
if [ -z "$IN_CONTAINER" ]; then
    exec docker run --rm -v "$PWD":/module -w /module -e IN_CONTAINER=1 -e OWNER="$(id -u):$(id -g)" alpine \
        sh -c 'apk add -q --no-cache gettext > /dev/null && sh translation.sh "$@"' sh "$@"
fi

set -e
find library -name "*.php" | sort > /tmp/files
xgettext --language=PHP --from-code=UTF-8 --sort-by-file --add-location=file --files-from=/tmp/files \
    --keyword=translate --keyword=translate:1,2c \
    --keyword=translatePlural:1,2 --keyword=translatePlural:1,2,4c \
    --keyword=t --keyword=t:1,2c --keyword=tp:1,2 --keyword=tp:1,2,4c \
    --keyword=mt:2 --keyword=mt:2,3c --keyword=mtp:2,3 --keyword=mtp:2,3,5c \
    --keyword=N_ --package-name="Topology Shapes Module" --output=/tmp/topologyshapes.pot

# Whether two .po files differ by more than the date of the code
same() {
    grep -v '^"POT-Creation-Date' "$1" > /tmp/a || true
    grep -v '^"POT-Creation-Date' "$2" > /tmp/b || true
    cmp -s /tmp/a /tmp/b
}

if [ "$1" = "--check" ]; then
    status=0
    for po in application/locale/*/LC_MESSAGES/topologyshapes.po; do
        [ -f "$po" ] || continue
        msgmerge --quiet --add-location=file --sort-by-file -o /tmp/new.po "$po" /tmp/topologyshapes.pot
        same "$po" /tmp/new.po || { echo "$po: texts differ from the code, run ./translation.sh"; status=1; }
        stats=$(msgfmt --check --statistics -o /tmp/new.mo "$po" 2>&1)
        case "$stats" in *fuzzy*|*untranslated*) echo "$po: $stats"; status=1 ;; esac
        cmp -s /tmp/new.mo "${po%.po}.mo" || { echo "${po%.po}.mo: outdated, run ./translation.sh"; status=1; }
    done
    exit $status
fi

if [ -n "$1" ]; then
    pos="application/locale/$1/LC_MESSAGES/topologyshapes.po"
else
    pos=$(ls application/locale/*/LC_MESSAGES/topologyshapes.po)
fi

for po in $pos; do
    if [ -f "$po" ]; then
        msgmerge --quiet --add-location=file --sort-by-file -o /tmp/new.po "$po" /tmp/topologyshapes.pot
        same "$po" /tmp/new.po || cp /tmp/new.po "$po"
    else
        mkdir -p "$(dirname "$po")"
        msginit --no-translator --locale="$(echo "$po" | cut -d/ -f3).UTF-8" --input=/tmp/topologyshapes.pot --output="$po"
    fi
    echo "$po: $(msgfmt --check --statistics -o "${po%.po}.mo" "$po" 2>&1)"
done
chown -R "$OWNER" application/locale
