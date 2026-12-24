const { test, expect } = require('@playwright/test');
const { draw, element, frame, labelBox, prims, colors, planColor, expectInside } = require(process.env.TOPOLOGY + '/plan');

// How shapes.js draws the shapes, on the test page of the Topology module:
// ../icingaweb2-module-topology/frontend.sh --extension .

const NAMES = ['router', 'switch', 'firewall', 'loadbalancer', 'rack', 'storage', 'accesspoint', 'workstation', 'printer', 'ups'];
const at = (x, y) => ({ x, y });
const shaped = (id, name, more = {}) => element(id, { label: name, shape: 'topologyshapes-' + name, ...more });
const grid = items => Object.fromEntries(items.map((item, i) => [item.data.id, at(150 + (i % 4) * 260, 100 + Math.floor(i / 4) * 200)]));
// A color of the theme as the canvas has it: 0xAABBGGRR
const pixel = async (page, name) => {
  const [r, g, b] = (await planColor(page, name)).match(/\d+/g).map(Number);

  return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
};
const errors = page => {
  const all = [];
  page.on('console', message => message.type() === 'error' && all.push(message.text()));
  page.on('pageerror', error => all.push(error.message));

  return all;
};

test('each shape has its outline, no box, and its label inside', async ({ page }) => {
  const logged = errors(page);
  const items = NAMES.map((name, i) => shaped(i + 1, name));
  await draw(page, items, { positions: grid(items) });

  for (const [i, name] of NAMES.entries()) {
    const id = `element:${i + 1}`;
    const outline = (await prims(page, id)).find(prim => prim.frame);

    expect(outline?.path, name).toMatch(/^M/);
    expect(await page.evaluate(id => cy.getElementById(id).style('border-opacity'), id), name).toBe('0');
    expectInside(await labelBox(page, id), await frame(page, id));
  }

  expect(logged).toEqual([]);
});

test('a shape is never smaller than a box and grows with its label', async ({ page }) => {
  const rows = [['requests', '1200', '/ s'], ['errors', '3', ''], ['latency', '20', 'ms']];
  const items = NAMES.flatMap((name, i) => [
    shaped(2 * i + 1, name, { label: 'x' }),
    shaped(2 * i + 2, name, { label: 'A label that is much longer than a box is wide', rows })
  ]);
  await draw(page, items, { positions: Object.fromEntries(items.map((item, i) => [item.data.id, at(200 + (i % 2) * 500, 100 + Math.floor(i / 2) * 220)])) });

  for (const [i, name] of NAMES.entries()) {
    const [small, big] = [await frame(page, `element:${2 * i + 1}`), await frame(page, `element:${2 * i + 2}`)];
    const zoom = await page.evaluate(() => cy.zoom());

    expect(small.width / zoom, name).toBeGreaterThanOrEqual(169);
    expect(small.height / zoom, name).toBeGreaterThanOrEqual(59);
    expect(big.width, name).toBeGreaterThan(small.width);
    expect(big.height, name).toBeGreaterThan(small.height);
    expectInside(await labelBox(page, `element:${2 * i + 2}`), big);
  }
});

test('the outline and the lines inside have the color of the state', async ({ page }) => {
  const items = NAMES.map((name, i) => shaped(i + 1, name, { label: '', state: 'down', severity: 2176 }));
  await draw(page, items, { positions: grid(items) });
  const [down, body] = [await pixel(page, 'down'), await pixel(page, 'element')];

  for (const [i, name] of NAMES.entries()) {
    const box = await frame(page, `element:${i + 1}`);
    const seen = await colors(page, box);
    const red = seen.filter(color => color === down).length;

    expect(red, name).toBeGreaterThan(100);
    expect(new Set(seen), name).toContain(body);
  }
});

test('a shape draws its sign inside its outline, a shape without its script is a box', async ({ page }) => {
  const logged = errors(page);
  // Where the sign of a shape is, away from its outline: from the left and the top, or from the bottom if negative
  const signs = { switch: [8, -13, 80, 9], firewall: [5, 3, 100, 10], rack: [3, 5, 6, 40], router: [70, 4, 30, 12] };
  const items = Object.keys(signs).map((name, i) => shaped(i + 1, name, { label: '', state: 'down', severity: 2176 }));
  await draw(page, items, { positions: grid(items) });
  const zoom = await page.evaluate(() => cy.zoom());

  for (const [i, [name, [x, y, w, h]]] of Object.entries(signs).entries()) {
    const box = await frame(page, `element:${i + 1}`);
    const top = y < 0 ? box.top + box.height + y * zoom : box.top + y * zoom;

    // Without a sign there is only the fill, thin lines blend with it
    const seen = new Set(await colors(page, { left: box.left + x * zoom, top, width: w * zoom, height: h * zoom }));
    expect(seen.size, name).toBeGreaterThan(1);
  }

  await draw(page, [shaped(1, 'gone', { label: 'web01' })]);
  expect(await page.evaluate(() => cy.getElementById('element:1').width())).toBe(170);
  expect(logged).toEqual([]);
});
