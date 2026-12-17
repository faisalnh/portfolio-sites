import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

async function render(overrides = {}) {
  const { renderPortfolio } = await import('./render.mjs');
  const content = JSON.parse(await readFile(new URL('./portfolio.json', import.meta.url)));
  const portrait = await readFile(new URL('./portrait.txt', import.meta.url), 'utf8');
  return renderPortfolio({ ...content, portrait, ...overrides });
}

test('renders Terminal UI without a theme picker', async () => {
  const html = await render();
  assert.match(html, /<html lang="en" data-theme="terminal">/);
  for (const text of ['Faisal Nur Hidayat', 'MWS Hub', 'CentralDB', 'ProofPoint', 'New school website']) {
    assert.ok(html.includes(text), `missing ${text}`);
  }
  assert.doesNotMatch(html, /<select\b|theme-picker/);
  assert.doesNotMatch(html, /self-managed payroll|lactation room|Semester 2|MWS App Launchpad/i);
});

test('ignores previous theme settings', async () => {
  assert.match(await render({ defaultTheme: 'editorial' }), /<html lang="en" data-theme="terminal">/);
});

test('CRT curvature keeps the center still and makes text rows bow outward at their midpoint', async () => {
  const { glassSample } = await import('./crt.mjs');
  assert.deepEqual(glassSample(0, 0), [128, 128]);
  assert.deepEqual(glassSample(1, 0), [191, 128]);
  assert.deepEqual(glassSample(1, 1), [254, 254]);
  assert.deepEqual(glassSample(-1, -1), [2, 2]);
});

test('keeps the portrait, tour, and full portfolio inside the CRT screen', async () => {
  const html = await render();
  const screen = html.match(/<div class="crt-screen">\s*<div class="crt-scroll" id="crt-scroll"[^>]*tabindex="0">([\s\S]*?)<\/main>\s*<footer>[\s\S]*?<\/footer>\s*<\/div>\s*<\/div>\s*<\/div>\s*<div class="crt-panel"/);
  assert.ok(screen, 'expected the CRT screen and a separate monitor control panel');
  assert.match(screen[1], /class="terminal-portrait"/);
  assert.match(screen[1], /id="terminal-next"/);
  assert.equal((screen[1].match(/data-terminal-step/g) ?? []).length, 5);
});

test('provides a DOS boot screen before the portfolio without blocking the no-script view', async () => {
  const html = await render();
  assert.match(html, /<pre id="crt-boot"[^>]*hidden>[\s\S]*?Starting MS-DOS\.\.\.[\s\S]*?C:\\&gt;PORTFOLIO\.BAT[\s\S]*?<\/pre>\s*<div class="page" id="top">/);
});

test('preserves every character and line of the supplied ASCII portrait', async () => {
  const html = await render();
  const portrait = html.match(/<pre class="terminal-portrait"[^>]*>([\s\S]*?)<\/pre>/);
  assert.ok(portrait, 'expected a preformatted portrait');
  assert.ok(portrait.index < html.indexOf('Faisal Nur Hidayat / Deputy GM &amp; MAD Labs Manager'));
  assert.doesNotMatch(html, /data-terminal-static/);
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };
  assert.equal(portrait[1].replace(/&(amp|lt|gt|quot|#39);/g, (_, key) => entities[key]),
    await readFile(new URL('./portrait.txt', import.meta.url), 'utf8'));
});

test('gives dense ASCII output part of the reveal without delaying the remaining text', async () => {
  const { outputWeight } = await import('./typing.mjs');
  assert.equal(outputWeight(24_158, true), 160);
  assert.equal(outputWeight(80, true), 80);
  assert.equal(outputWeight(300, false), 300);
});

test('provides five ordered terminal steps and an initially hidden Next control', async () => {
  const html = await render();
  const stages = [...html.matchAll(/<section\b[^>]*aria-labelledby="([^"]+)"[^>]*data-terminal-step/g)];
  assert.deepEqual(stages.map(stage => stage[1]), ['headline', 'strategy-title', 'progress-title', 'learning-title', 'appreciation-title']);
  const menu = html.match(/<nav aria-label="Portfolio">([\s\S]*?)<\/nav>/)[1];
  const destinations = [...menu.matchAll(/href="#([^"]+)"/g)].map(link => link[1]);
  assert.deepEqual(destinations, ['strategy', 'progress', 'learning', 'appreciation']);
  for (const id of destinations) assert.ok(html.includes(`id="${id}"`));
  assert.match(html, /<p class="command" id="terminal-next-line" hidden>/);
  assert.match(html, /<button type="button" id="terminal-next">Next<\/button>/);
  assert.doesNotMatch(html, /Skip typing|terminal-skip/);
  assert.match(html, /id="terminal-controls"[^>]*\bhidden\b/);
  assert.ok(stages.every(([markup]) => !markup.includes('hidden')), 'all content stays visible without JavaScript');
});

test('links to the Innovator certificate in a new tab without embedding it', async () => {
  const html = await render();
  assert.match(html, /<a href="\.\/google-certified-innovator\.png" target="_blank" rel="noopener noreferrer">View certificate \(opens in a new tab\)<\/a>/);
  assert.doesNotMatch(html, /<(?:img|iframe)\b[^>]*google-certified-innovator/);
});

test('features Student Council mentoring alongside MAD Labs achievements', async () => {
  const html = await render();
  const performance = html.match(/<section[^>]*id="progress"[\s\S]*?<\/section>/)[0];
  assert.match(performance, /<h3>CentralDB and MWS Hub<\/h3>/);
  const council = performance.match(/<h3>Student Council Mentor<\/h3>[\s\S]*?<\/article>/);
  assert.ok(council, 'expected Student Council mentoring in Performance & Achievements');
  assert.match(council[0], /My contribution:[\s\S]*<li>Student Council President Election<\/li>/);
  for (const activity of ['Leadership Camp', 'Heroes Day', 'Charity Week']) {
    assert.ok(council[0].includes(`target="_blank" rel="noopener noreferrer">${activity} ↗</a>`));
  }
});

test('paces output by section length and includes the last character at five seconds', async () => {
  const { charactersAt } = await import('./typing.mjs');
  assert.equal(charactersAt(500, 0), 0);
  assert.equal(charactersAt(500, 2500), 250);
  assert.equal(charactersAt(1200, 2500), 600);
  assert.equal(charactersAt(500, 4999), 499);
  assert.equal(charactersAt(500, 5500), 500);
});

test('displays internal work without emitting its destination', async () => {
  const html = await render({ projects: [
    { title: 'Internal report', category: 'Reporting', access: 'Internal', url: 'https://intranet.example/report' },
  ] });
  assert.match(html, /Internal report/);
  assert.doesNotMatch(html, /intranet\.example/);
});

test('escapes portfolio text before inserting it into markup', async () => {
  const html = await render({ name: 'Research & Design <script>' });
  assert.match(html, /Research &amp; Design &lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
});
