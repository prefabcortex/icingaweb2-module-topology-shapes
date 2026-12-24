# Icinga Web Topology Shapes Module

> [!IMPORTANT]
> **This is an extension for the [Icinga Web Topology Module](https://github.com/prefabcortex/icingaweb2-module-topology).**
> It does nothing without it.
>
> Want all extensions at once? The [bundle](https://github.com/prefabcortex/icingaweb2-module-topology#bundle) has
> the Topology module and all its extensions in one download.

Shapes of network devices for the plans of the
[Topology module](https://github.com/prefabcortex/icingaweb2-module-topology): router, switch, firewall,
load balancer, rack, storage, access point, workstation, printer and UPS.

![The ten shapes in a plan](doc/img/shapes.png)

All it does goes through the hook `Topology/V1/Extension` of the Topology module.

## Requirements

* PHP >= 8.2
* The Topology module >= 1.0.0, set up and enabled

## Installation

Put the module into the module directory of Icinga Web. Icinga Web takes the name of a module from its
directory, so it must be called `topologyshapes`:

```
cd /usr/share/icingaweb2/modules
git clone https://github.com/prefabcortex/icingaweb2-module-topology-shapes.git topologyshapes
icingacli module enable topologyshapes
```

It has no database and no configuration. The Topology module stores the shape with the element, so it is copied with the
plan and part of its snapshots. If this module is disabled, the elements are normal boxes. Enable it again and the
shapes are back.

## Usage

In the edit mode of a plan, mark an element and choose one of the shapes in its field "Shape". The element
keeps all it has: host, label, icon, values and trend.

| Shape | How it looks |
| --- | --- |
| Router | Round ends, two arrows that pass each other |
| Switch | A flat box with a row of ports |
| Firewall | A box with bricks along its top |
| Load balancer | One comes in at the point on the left and is sent on to many |
| Rack | A cabinet with its rails |
| Storage | A stack of disks |
| Access point | A box with the waves of its radio above it |
| Workstation | A screen on its stand |
| Printer | A box with paper on top |
| UPS | A battery |

The outline and the lines inside have the color of the state, like the border of a normal box. A shape grows
with its label and is never smaller than a box. The shapes are in the image to download too.

## Development

All tools run in Docker, no PHP or Node is needed on the host. They expect the Icinga code and the Topology
module next to this module, see `.github/icinga.sh`. Run them before each commit, GitHub runs the same:

```
./composer.sh install       # once
./phpstan.sh                # static analysis
./phpcs.sh                  # code style, ./phpcs.sh --fix fixes what can be fixed
./csfixer.sh                # what phpcs does not check, ./csfixer.sh --fix fixes it
./rector.sh                 # show what Rector would change, ./rector.sh --fix applies it
./phpunit.sh                # unit tests
./lint.sh                   # ESLint and TypeScript for public/js, ./lint.sh --fix
./frontend.sh               # tests of public/js with Playwright, on the test page of the Topology module
./translation.sh            # update the translations
./translation.sh --check    # fail if a translation is missing or outdated
```

`public/js/shapes.js` has the shapes: each is an outline as a path of SVG, the size of the element for a label
and a few lines inside. To add one, add it there and name it in
`library/Topologyshapes/ProvidedHook/Shapes.php`.

## About

Made by Dominic Blaß, https://www.prefabcortex.com. Not a part of Icinga.

## License

GPL-3.0-or-later, see [LICENSE](LICENSE).
