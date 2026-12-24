<?php

declare(strict_types=1);

namespace Icinga\Module\Topologyshapes\ProvidedHook;

use Icinga\Module\Topology\Hook\V1\ExtensionHook;
use Icinga\Module\Topologyshapes\Tests\ShapesTest;
use ipl\I18n\Translation;

/**
 * Shapes of network devices for the elements of the plans. This only names them, public/js/shapes.js draws them.
 *
 * @see ShapesTest
 */
final class Shapes extends ExtensionHook
{
    use Translation;

    public function __construct()
    {
        $this->translationDomain = 'topologyshapes';
    }

    public function label(): string
    {
        return $this->translate('Shapes');
    }

    /**
     * @return array<string, string> The names are those of public/js/shapes.js
     */
    public function shapes(): array
    {
        return [
            'router'       => $this->translate('Router'),
            'switch'       => $this->translate('Switch'),
            'firewall'     => $this->translate('Firewall'),
            'loadbalancer' => $this->translate('Load balancer'),
            'rack'         => $this->translate('Rack'),
            'storage'      => $this->translate('Storage'),
            'accesspoint'  => $this->translate('Access point'),
            'workstation'  => $this->translate('Workstation'),
            'printer'      => $this->translate('Printer'),
            'ups'          => $this->translate('UPS')
        ];
    }

    /**
     * @return list<string>
     */
    public function scripts(): array
    {
        return ['shapes.js'];
    }
}
