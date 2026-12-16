const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { resolve } = require('node:path');
const vm = require('node:vm');
const root = resolve(__dirname, '..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
const js = readFileSync(resolve(root, 'js/main.js'), 'utf8');
const jsonBlock = (id) => JSON.parse(html.match(new RegExp(`<script[^>]*id="${id}"[^>]*>([\\s\\S]*?)</script>`))[1]);
const business = jsonBlock('business-data');
const messages = jsonBlock('contact-messages');

function statusAt(iso, schedule = business.openingHoursSpecification) {
  const nodes = { '.status-copy': { textContent: '' }, '.status-detail': { textContent: '' } };
  const classes = new Map();
  const status = { querySelector: (key) => nodes[key], classList: { toggle: (key, value) => classes.set(key, value) } };
  const data = { ...business, openingHoursSpecification: schedule };
  const document = {
    querySelector: (key) => ({
      '#business-data': { textContent: JSON.stringify(data) },
      '#contact-messages': { textContent: JSON.stringify(messages) },
      '#business-status': status,
    })[key] || null,
    querySelectorAll: () => [], addEventListener() {},
  };
  class FixedDate extends Date { constructor(...args) { super(...(args.length ? args : [iso])); } }
  vm.runInNewContext(js, { document, Date: FixedDate, Intl, window: { matchMedia: () => ({}), setInterval() {} } });
  return { open: classes.get('is-open'), copy: nodes['.status-copy'].textContent, detail: nodes['.status-detail'].textContent };
}

test('recursos locales y anclas existen, sin IDs duplicados', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, ref] of html.matchAll(/\b(?:src|href|srcset)="([^"]+)"/g)) {
    if (ref.startsWith('#')) assert.ok(ids.includes(ref.slice(1)), ref);
    else if (!/^[a-z]+:/i.test(ref)) assert.ok(existsSync(resolve(root, decodeURIComponent(ref))), ref);
  }
});

test('contactos sin JavaScript coinciden con teléfonos y mensajes compartidos', () => {
  for (const [tag] of html.matchAll(/<a\b[^>]*data-contact="[^"]+"[^>]*>/g)) {
    const contact = tag.match(/data-contact="([^"]+)"/)[1];
    const href = tag.match(/href="([^"]+)"/)[1];
    const phone = business.telephone[contact.startsWith('mobile') ? 1 : 0];
    if (contact.endsWith('-call')) assert.equal(href, `tel:${phone}`);
    else {
      const url = new URL(href);
      assert.equal(url.pathname, `/${phone.slice(1)}`);
      assert.equal(url.searchParams.get('text'), messages[tag.match(/data-message="([^"]+)"/)[1]]);
    }
  }
});

test('abre exactamente a las 07:20 y cierra a las 18:00 en Monterrey', () => {
  assert.equal(statusAt('2026-12-16T13:19:00Z').open, false);
  assert.equal(statusAt('2026-12-16T13:20:00Z').open, true);
  assert.equal(statusAt('2026-12-16T23:59:00Z').open, true);
  const closed = statusAt('2026-12-17T00:00:00Z');
  assert.equal(closed.open, false);
  assert.match(closed.detail, /mañana a las 7:20/);
});

test('domingo usa su propio horario', () => {
  assert.equal(statusAt('2026-12-20T14:59:00Z').open, false);
  assert.equal(statusAt('2026-12-20T15:00:00Z').open, true);
  assert.equal(statusAt('2026-12-20T21:00:00Z').open, false);
});

test('busca la siguiente apertura aunque mañana esté cerrado', () => {
  const weekdays = [business.openingHoursSpecification[0]];
  const result = statusAt('2026-12-20T00:00:00Z', weekdays);
  assert.equal(result.open, false);
  assert.match(result.detail, /el lunes a las 7:20/);
});

test('semana sin atención no causa errores ni promete apertura', () => {
  const result = statusAt('2026-12-16T18:00:00Z', []);
  assert.equal(result.open, false);
  assert.match(result.detail, /Consulta el próximo horario/);
});

test('permite un segundo intervalo de atención el mismo día', () => {
  const schedule = [
    { dayOfWeek: ['Wednesday'], opens: '08:00', closes: '12:00' },
    { dayOfWeek: ['Wednesday'], opens: '14:00', closes: '18:00' },
  ];
  const result = statusAt('2026-12-16T19:00:00Z', schedule);
  assert.equal(result.open, false);
  assert.match(result.detail, /hoy a las 2:00/);
});

test('horario visible coincide con los datos estructurados', () => {
  const hours = html.match(/<dl class="hours-list">([\s\S]*?)<\/dl>/)[1];
  const text = hours.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  for (const row of business.openingHoursSpecification) {
    for (const time of [row.opens, row.closes]) {
      const [hour, minute] = time.split(':').map(Number);
      assert.ok(text.includes(`${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'a. m.' : 'p. m.'}`));
    }
  }
});
