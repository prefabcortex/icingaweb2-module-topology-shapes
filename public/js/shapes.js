/**
 * Shapes of network devices. Each is an outline the plan fills and frames in the color of the state, and a few
 * lines inside that say what it is. The label is always in the middle of the free part.
 *
 * @typedef {(ctx: CanvasRenderingContext2D, width: number, height: number, tools: TopologyTools, color: string) => void} Inside
 */

define(function () {

    "use strict";

    // An element is never smaller than a normal box, and its label has this room around it
    const LEAST = { width: 170, height: 60 };
    const ROOM = 20;

    // How high the band is that a shape draws its sign in, above or below the label
    const BAND = 16;

    // A shape in the picker of the properties is small: its parts are never more than this part of it
    const MOST = 0.38;

    /** @type {(size: number, of: number) => number} */
    const part = (size, of) => Math.min(size, of * MOST);

    /**
     * A box with round corners as a path of SVG
     *
     * @param {number} x
     * @param {number} y
     * @param {number} w
     * @param {number} h
     * @param {number} r
     */
    function box(x, y, w, h, r)
    {
        r = Math.max(0, Math.min(r, w / 2, h / 2));

        return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}`
            + `A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}`
            + `A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    }

    /**
     * The size of an element for a label, with more room on some sides
     *
     * @param {number} width Of the label
     * @param {number} height Of the label
     * @param {{left?: number, right?: number, top?: number, bottom?: number}} more
     */
    function sized(width, height, { left = 0, right = 0, top = 0, bottom = 0 })
    {
        return {
            width: Math.max(LEAST.width, width + ROOM) + left + right,
            height: Math.max(LEAST.height, height + ROOM) + top + bottom,
            shift: { x: (left - right) / 2, y: (top - bottom) / 2 }
        };
    }

    /**
     * Starts the lines inside a shape: thin, in the color of its outline
     *
     * @param {CanvasRenderingContext2D} ctx
     * @param {string} color
     * @param {number} width
     */
    function pen(ctx, color, width = 1.5)
    {
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
    }

    /**
     * A line with an arrow head at its end
     *
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} x1
     * @param {number} y1
     * @param {number} x2
     * @param {number} y2
     * @param {number} head
     */
    function arrow(ctx, x1, y1, x2, y2, head = 3.5)
    {
        const angle = Math.atan2(y2 - y1, x2 - x1);
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        for (const side of [-1, 1]) {
            ctx.moveTo(x2, y2);
            ctx.lineTo(x2 - head * Math.cos(angle + side * 0.6), y2 - head * Math.sin(angle + side * 0.6));
        }
    }

    /**
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} x
     * @param {number} y
     * @param {number} r
     */
    function dot(ctx, x, y, r)
    {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 2 * Math.PI);
        ctx.fill();
    }

    /** @type {Object<string, TopologyShape>} */
    const SHAPES = {
        // Round ends, and two arrows that pass each other
        router: {
            lines: 'round-rectangle',
            size: (width, height) => sized(width, height, { left: 10, right: 10, top: BAND }),
            outline: (width, height) => box(0, 0, width, height, Math.min(height / 2, 26)),
            paint(ctx, width, height, tools, color) {
                const band = part(BAND, height);
                const [x, y, long] = [width / 2, band / 2 + 4, Math.min(13, width / 5)];
                pen(ctx, color);
                arrow(ctx, x - long, y - 2.5, x + long, y - 2.5);
                arrow(ctx, x + long, y + 2.5, x - long, y + 2.5);
                ctx.stroke();
            }
        },
        // A flat box with a row of ports along its bottom
        switch: {
            lines: 'round-rectangle',
            size: (width, height) => sized(width, height, { bottom: BAND }),
            outline: (width, height) => box(0, 0, width, height, 3),
            paint(ctx, width, height, tools, color) {
                const band = part(BAND, height);
                const port = Math.min(7, band - 6);
                const ports = Math.max(2, Math.min(8, Math.floor((width - 16) / (port + 4))));
                pen(ctx, color, 1);
                ctx.globalAlpha *= 0.5;
                ctx.moveTo(1, height - band);
                ctx.lineTo(width - 1, height - band);
                ctx.stroke();
                ctx.globalAlpha /= 0.5;
                for (let i = 0; i < ports; i++) {
                    ctx.strokeRect(10 + i * (port + 4), height - band + (band - port) / 2, port, port);
                }

                dot(ctx, width - 10, height - band / 2, 1.5);
            }
        },
        // A box with two rows of bricks along its top
        firewall: {
            lines: 'round-rectangle',
            size: (width, height) => sized(width, height, { top: BAND }),
            outline: (width, height) => box(0, 0, width, height, 3),
            paint(ctx, width, height, tools, color) {
                const band = part(BAND, height);
                const brick = Math.min(24, width / 3);
                pen(ctx, color, 1);
                ctx.moveTo(1, band);
                ctx.lineTo(width - 1, band);
                ctx.moveTo(1, band / 2);
                ctx.lineTo(width - 1, band / 2);
                for (let x = brick / 2; x < width - 2; x += brick) {
                    ctx.moveTo(x, 1);
                    ctx.lineTo(x, band / 2);
                }

                for (let x = brick; x < width - 2; x += brick) {
                    ctx.moveTo(x, band / 2);
                    ctx.lineTo(x, band);
                }

                ctx.stroke();
            }
        },
        // One comes in at the point on the left, and is sent on to many
        loadbalancer: {
            lines: 'round-rectangle',
            size: (width, height) => sized(width, height, { left: 24 }),
            outline: (width, height) => {
                const nose = part(24, width);

                return `M${nose} 0H${width - 3}A3 3 0 0 1 ${width} 3V${height - 3}A3 3 0 0 1 ${width - 3} ${height}`
                    + `H${nose}L0 ${height / 2}Z`;
            },
            paint(ctx, width, height, tools, color) {
                const nose = part(24, width);
                const spread = Math.min(11, height / 4);
                pen(ctx, color);
                for (const way of [-1, 0, 1]) {
                    arrow(ctx, 6, height / 2, nose + 2, height / 2 + way * spread, 3);
                }

                ctx.stroke();
                dot(ctx, 6, height / 2, 2);
            }
        },
        // A cabinet: the rails with their holes on both sides
        rack: {
            lines: 'rectangle',
            size: (width, height) => sized(width, height, { left: 12, right: 12 }),
            outline: (width, height) => box(0, 0, width, height, 2),
            paint(ctx, width, height, tools, color) {
                const rail = part(12, width / 2);
                pen(ctx, color, 1);
                for (const x of [rail, width - rail]) {
                    ctx.moveTo(x, 1);
                    ctx.lineTo(x, height - 1);
                }

                ctx.stroke();
                for (let y = 7; y < height - 4; y += 9) {
                    dot(ctx, rail / 2, y, 1.3);
                    dot(ctx, width - rail / 2, y, 1.3);
                }
            }
        },
        // A stack of disks: a cylinder with the edges of its disks
        storage: {
            lines: 'round-rectangle',
            size: (width, height) => sized(width, height, { top: 28, bottom: 8 }),
            outline: (width, height) => {
                const lid = part(8, height / 2);
                /** @type {(sweep: number, x: number, y: number) => string} */
                const arc = (sweep, x, y) => `A${width / 2} ${lid} 0 0 ${sweep} ${x} ${y}`;

                return `M0 ${lid}${arc(1, width, lid)}V${height - lid}${arc(1, 0, height - lid)}Z`
                    + `M0 ${lid}${arc(0, width, lid)}`;
            },
            paint(ctx, width, height, tools, color) {
                const lid = part(8, height / 2);
                const step = part(7, height / 3);
                pen(ctx, color, 1);
                for (const y of [lid + step, lid + 2 * step]) {
                    ctx.moveTo(1, y);
                    ctx.ellipse(width / 2, y, width / 2 - 1, lid, 0, Math.PI, 0, true);
                }

                ctx.stroke();
            }
        },
        // A box with the waves of its radio above it
        accesspoint: {
            lines: 'round-rectangle',
            size: (width, height) => sized(width, height, { top: 24 }),
            outline: (width, height) => box(0, part(24, height * 1.4), width, height - part(24, height * 1.4), 8),
            paint(ctx, width, height, tools, color) {
                const top = part(24, height * 1.4);
                pen(ctx, color, 2);
                for (const radius of [0.3, 0.58, 0.86].map(size => size * (top - 3))) {
                    ctx.moveTo(width / 2 + radius * Math.cos(1.25 * Math.PI), top - 3 + radius * Math.sin(1.25 * Math.PI));
                    ctx.arc(width / 2, top - 3, radius, 1.25 * Math.PI, 1.75 * Math.PI);
                }

                ctx.stroke();
            }
        },
        // A screen on its stand
        workstation: {
            lines: 'round-rectangle',
            size: (width, height) => sized(width, height, { bottom: 14 }),
            outline: (width, height) => {
                const stand = part(14, height);
                const [x, foot] = [width / 2, Math.min(26, width / 3)];

                return box(0, 0, width, height - stand, 5)
                    + `M${x - foot / 3} ${height - stand}L${x - foot / 2} ${height - 3}H${x + foot / 2}`
                    + `L${x + foot / 3} ${height - stand}Z`
                    + box(x - foot, height - 3, 2 * foot, 3, 1.5);
            }
        },
        // A box with the paper in its tray on top, and the slot the pages come out of
        printer: {
            lines: 'round-rectangle',
            size: (width, height) => sized(width, height, { top: 12, bottom: 10 }),
            outline: (width, height) => {
                const paper = part(12, height);

                return `M${0.2 * width} ${paper}V0H${0.8 * width}V${paper}Z` + box(0, paper, width, height - paper, 4);
            },
            paint(ctx, width, height, tools, color) {
                const [paper, slot] = [part(12, height), part(10, height * 0.6)];
                pen(ctx, color);
                ctx.moveTo(0.2 * width, height - slot);
                ctx.lineTo(0.8 * width, height - slot);
                ctx.stroke();
                dot(ctx, width - 10, paper + 8, 1.5);
            }
        },
        // A battery: its pole on the right, plus and minus
        ups: {
            lines: 'round-rectangle',
            size: (width, height) => sized(width, height, { right: 8, top: 10 }),
            outline: (width, height) => {
                const pole = part(8, width / 2);

                return box(0, 0, width - pole, height, 4)
                    + box(width - pole, height / 2 - Math.min(10, height / 4), pole, Math.min(20, height / 2), 2);
            },
            paint(ctx, width, height, tools, color) {
                const pole = part(8, width / 2);
                const [left, right, y] = [12, width - pole - 12, Math.min(10, height / 4)];
                pen(ctx, color);
                ctx.moveTo(left - 4, y);
                ctx.lineTo(left + 4, y);
                ctx.moveTo(right - 4, y);
                ctx.lineTo(right + 4, y);
                ctx.moveTo(right, y - 4);
                ctx.lineTo(right, y + 4);
                ctx.stroke();
            }
        }
    };

    /** @param {TopologyExtension} topology */
    return function (topology) {
        for (const [name, shape] of Object.entries(SHAPES)) {
            topology.shape(name, shape);
        }
    };
});
