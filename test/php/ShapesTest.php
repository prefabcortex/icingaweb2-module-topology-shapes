<?php

declare(strict_types=1);

namespace Icinga\Module\Topologyshapes\Tests;

use Icinga\Module\Topology\Hook\V1\FixedReadings;
use Icinga\Module\Topology\Hook\V1\Item;
use Icinga\Module\Topology\Hook\V1\Kind;
use Icinga\Module\Topology\Hook\V1\PlainSection;
use Icinga\Module\Topologyshapes\ProvidedHook\Shapes;
use PHPUnit\Framework\TestCase;

final class ShapesTest extends TestCase
{
    public function testEachShapeHasANameTheTopologyModuleTakesAndALabel(): void
    {
        $shapes = (new Shapes())->shapes();

        self::assertCount(10, $shapes);
        foreach ($shapes as $name => $label) {
            self::assertMatchesRegularExpression('/^[a-z0-9]{1,30}$/', $name);
            self::assertNotSame('', $label);
        }
    }

    public function testTheScriptDrawsExactlyTheShapesThatAreNamed(): void
    {
        $script = (string) file_get_contents(dirname(__DIR__, 2) . '/public/js/shapes.js');
        preg_match_all('/^ {8}([a-z0-9]+): \{$/m', $script, $drawn);

        self::assertSame(array_keys((new Shapes())->shapes()), $drawn[1]);
        self::assertSame(['shapes.js'], (new Shapes())->scripts());
    }

    public function testItAddsNothingElse(): void
    {
        $shapes = new Shapes();
        $item = new Item(Kind::Element, 1, 'web01', host: 'web01');
        $section = new PlainSection();
        $shapes->decorate([$item], new FixedReadings());
        $shapes->fields($section, $item);

        self::assertSame([], $shapes->types());
        self::assertSame([], $section->names());
        self::assertTrue($item->look()->isEmpty());
    }
}
