<?php

declare(strict_types=1);

use PhpCsFixer\Config;
use PhpCsFixer\Finder;

// What phpcs and Rector do not check. The style itself is in phpcs.xml.
return (new Config())
    ->setRiskyAllowed(true)
    ->setUsingCache(false)
    ->setRules([
        // No fully qualified class names, also not after @see: import them
        'fully_qualified_strict_types' => ['import_symbols' => true],
        'array_push'                   => true,
        'backtick_to_shell_exec'       => true,
        'lowercase_static_reference'   => true,
        'modernize_types_casting'      => true,
        'no_superfluous_elseif'        => true,
        'no_useless_else'              => true,
        'ordered_interfaces'           => true,
        'ordered_traits'               => true,
        'protected_to_private'         => true,
        'self_accessor'                => true,
        'self_static_accessor'         => true,
    ])
    ->setFinder(Finder::create()->in(__DIR__)->exclude(['vendor', 'node_modules']));
