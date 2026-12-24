<?php

declare(strict_types=1);

use Rector\Config\RectorConfig;

// All sets that are not deprecated. Left out: namedArgs (style only).
return RectorConfig::configure()
    ->withPaths([
        __DIR__ . '/library',
        __DIR__ . '/test/php',
    ])
    // Only to know their classes
    ->withAutoloadPaths([
        __DIR__ . '/../icingaweb2/library',
        __DIR__ . '/../icinga-php-library/vendor',
        __DIR__ . '/../icinga-php-thirdparty/vendor',
        __DIR__ . '/../icingadb-web/library',
        __DIR__ . '/../icingaweb2-module-topology/library',
    ])
    ->withPhpSets(php82: true)
    ->withPreparedSets(
        deadCode: true,
        codeQuality: true,
        codingStyle: true,
        typeDeclarations: true,
        typeDeclarationDocblocks: true,
        privatization: true,
        rectorPreset: true,
    )
    ->withImportNames(removeUnusedImports: true)
    ->withCache('/tmp/rector');
