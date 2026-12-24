<?php

declare(strict_types=1);

/** @var Module $this */

use Icinga\Application\Modules\Module;
use Icinga\Module\Topologyshapes\ProvidedHook\Shapes;

// Always: the shapes are part of a plan, also for who has no permission for this module
$this->provideHook('Topology/V1/Extension', Shapes::class, true);
