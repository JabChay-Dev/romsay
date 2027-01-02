import test from 'node:test';
import assert from 'node:assert/strict';
import { providers, matches, labels, providerImage } from './catalog.js';

test('public catalog has valid contact formats and bilingual labels', () => {
  assert.equal(new Set(providers.map((p) => p.name)).size, providers.length);
  for (const p of providers) {
    assert.match(p.phone.replaceAll(' ', ''), /^0[1-9]\d{7,8}$/);
    if (p.email) assert.match(p.email, /^[^\s@]+@[^\s@]+\.\w+$/);
    assert.equal(new URL(p.url).protocol, 'https:');
    assert.ok(Number.isFinite(Date.parse(p.checked)));
    for (const key of [p.type, p.place, ...p.services, ...p.languages])
      assert.equal(labels[key].length, 2);
    assert.equal(p.info.length, 2);
  }
});

const sample = {
  ...providers[0],
  name: 'Test clinic',
  services: ['therapy', 'psychiatry'],
  phoneService: 'therapy',
  checked: '2026-12-30',
};
const start = Date.parse('2026-12-30T00:00:00+07:00');
test('combined filters match the same service', () => {
  assert.ok(matches(sample, { place: 'remote', service: 'therapy', query: 'TEST ភ្នំពេញ' }, start));
  assert.equal(matches(sample, { place: 'remote', service: 'psychiatry' }, start), false);
});
test('hide contacts at 90 days Cambodia time', () => {
  const end = start + 90 * 86400000;
  assert.ok(matches(sample, {}, end - 1));
  assert.equal(matches(sample, {}, end), false);
});

test('Spanish assessment filter returns a reviewed practitioner', () => {
  const now = Date.parse('2027-01-02T12:00:00+07:00');
  const result = providers.filter(p => matches(p, { language: 'es', service: 'assessment' }, now));
  assert.ok(result.some(p => p.name === 'Mariana Ramírez Zavala'));
});

test('professionals use matched portraits or the person icon, never a clinic logo', () => {
  const rada = providers.find(p => p.name === 'Rada Chhorn');
  assert.equal(providerImage(rada), 'rada.webp');
  assert.equal(providerImage({ ...rada, name: 'Another person' }), null);
  assert.equal(providerImage({ ...rada, url: 'https://example.org/' }), null);
  assert.equal(providerImage(providers.find(p => p.name === 'Serey Samchet')), null);
  assert.equal(providerImage(providers.find(p => p.name === 'The Bamboo Centre')), 'bamboo.png');
});

test('provider slugs create stable lowercase profile routes', async () => {
  const { providerSlug } = await import('./catalog.js');
  assert.equal(providerSlug(providers.find(p => p.name === 'Chendamony Sokun')), 'chendamony-sokun');
  assert.equal(providerSlug(providers.find(p => p.name === 'Mariana Ramírez Zavala')), 'mariana-ramirez-zavala');
});
