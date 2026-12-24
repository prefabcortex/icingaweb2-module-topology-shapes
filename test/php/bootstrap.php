<?php

declare(strict_types=1);

use ipl\I18n\NoopTranslator;
use ipl\I18n\StaticTranslator;

// The module's own classes come from Composer (autoload-dev), ipl from the parent folder
require dirname(__DIR__, 2) . '/vendor/autoload.php';
require dirname(__DIR__, 3) . '/icinga-php-library/vendor/autoload.php';

// The topology module is not installed with Composer, the tests need its hook
spl_autoload_register(function (string $class): void {
    $prefix = 'Icinga\\Module\\Topology\\';
    if (! str_starts_with($class, $prefix)) {
        return;
    }

    $path = str_replace('\\', '/', substr($class, strlen($prefix)));
    $file = dirname(__DIR__, 3) . "/icingaweb2-module-topology/library/Topology/$path.php";
    if (! is_file($file)) {
        return;
    }

    require $file;
});

// Without Icinga Web the texts stay as they are in the code
StaticTranslator::$instance = new NoopTranslator();
