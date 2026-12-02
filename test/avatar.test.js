import assert from 'node:assert/strict';
import test from 'node:test';
import { colorThemes, looks, partOptions, palettes, presets, rigDefaults } from '../src/catalog.js';
import { normalize, renderAvatar } from '../src/avatar.js';
import { randomAvatar } from '../src/random.js';

test('presets cover every base and use parts that the editor can select', () => {
  assert.equal(presets.length, 13);
  for (const rig of Object.keys(rigDefaults)) {
    assert.ok(presets.some(preset => preset.config.rig === rig), 'Missing base: ' + rig);
  }
  for (const preset of presets) {
    for (const part of Object.keys(looks)) {
      assert.ok(Object.hasOwn(partOptions(part, preset.config.rig), preset.config[part]), preset.id + ': invalid ' + part);
    }
    assert.match(renderAvatar(preset.config), /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  }
});

test('limits skeleton eyes, nose, mouth, and ears to matching art', () => {
  assert.deepEqual(Object.keys(partOptions('eyes', 'skull')), ['glow', 'hollow']);
  assert.deepEqual(Object.keys(partOptions('nose', 'skull')), ['bone']);
  assert.deepEqual(Object.keys(partOptions('mouth', 'skull')), ['teeth']);
  assert.deepEqual(Object.keys(partOptions('ears', 'skull')), ['none']);
  assert.deepEqual(Object.keys(partOptions('beard', 'skull')), ['none']);
});

test('offers elf and kitsune ear shapes at their respective anchors', () => {
  assert.deepEqual(Object.keys(partOptions('ears', 'elf')), ['human', 'point', 'long']);
  assert.deepEqual(Object.keys(partOptions('ears', 'yokai')), ['fox', 'point', 'human']);
  assert.equal(presets.find(preset => preset.id === 'fox').config.ears, 'fox');
});

test('all named palette choices are complete, usable hex colors', () => {
  for (const [group, swatches] of Object.entries(palettes)) {
    for (const [hex, name] of Object.entries(swatches)) {
      assert.match(hex, /^#[\da-f]{6}$/i, group + ': ' + name);
      assert.ok(name.length > 0);
    }
  }
  for (const [part, options] of Object.entries(looks)) {
    for (const name of Object.values(options)) assert.ok(name.length > 0, part);
  }
});

test('includes polished, contrasting color themes that also pass the color editor', () => {
  assert.equal(colorThemes.length, 6);
  assert.equal(new Set(colorThemes.map(theme => theme.id)).size, colorThemes.length);
  for (const theme of colorThemes) {
    assert.equal(new Set(Object.keys(theme.colors)).size, 5);
    for (const [part, hex] of Object.entries(theme.colors)) {
      assert.match(hex, /^#[\da-f]{6}$/i, theme.id + ': ' + part);
    }
    assert.match(theme.background, /^#[\da-f]{6}$/i);
    assert.notEqual(theme.colors.cloth, theme.background);
  }
});

test('supports a transparent background without dropping any character layers', () => {
  const avatar = normalize(presets.find(preset => preset.id === 'moon-elf').config);
  const opaque = renderAvatar(avatar);
  assert.match(opaque, /<path d="M0 0h512v512H0Z"/);
  avatar.background.mode = 'transparent';
  const transparent = renderAvatar(avatar);
  assert.doesNotMatch(transparent, /<path d="M0 0h512v512H0Z"/);
  for (const layer of ['shoulders', 'neck', 'collar', 'face', 'eye', 'front-hair']) {
    assert.ok(transparent.includes('data-layer="' + layer + '"'), layer);
  }
});

test('escapes accessible alt text and returns a self-contained, downloadable SVG', () => {
  const svg = renderAvatar({ label: '<img src=x onerror=alert(1)>' });
  assert.doesNotMatch(svg, /aria-label="<img/);
  assert.match(svg, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(svg, /xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  const hairId = svg.match(/<linearGradient id="([\w-]+-hair)"/)?.[1];
  assert.ok(hairId);
  assert.ok(svg.includes('fill="url(#' + hairId + ')"'));
});

test('renders each supported human eye shape and palette as a distinct character', () => {
  const eyes = Object.keys(partOptions('eyes', 'human'));
  const withoutIds = svg => svg.replaceAll(/huimian-[\da-z]+-[\da-z]+-/g, 'portrait-');
  const renders = eyes.map(eye => withoutIds(renderAvatar({ ...presets[0].config, eyes: eye })));
  assert.equal(new Set(renders).size, eyes.length);
  const withColor = renderAvatar({ ...presets[0].config, colors: { ...presets[0].config.colors, hair: '#3c86a8', iris: '#df805e' } });
  assert.match(withColor, /stop-color="#3c86a8"/);
  assert.match(withColor, /stop-color="#df805e"/);
});

test('normalizes third-party configurations without allowing arbitrary SVG color injection', () => {
  const input = {
    ...presets[0].config,
    eyes: '<script>',
    rig: 'unknown-rig',
    colors: { hair: 'url(javascript:alert(1))' },
    background: { color: 'url(javascript:alert(1))' },
  };
  assert.equal(normalize(input).background.color, '#30244a');
  const avatar = renderAvatar(input);
  assert.match(avatar, /stop-color="#9b78cf"/);
  assert.match(avatar, /stop-color="#30244a"/);
  assert.doesNotMatch(avatar, /javascript:|url\(javascript/);
  assert.deepEqual(normalize(null), normalize([]));
});

test('fixes incompatible persisted and embedded combinations without losing finished artwork', () => {
  const bone = normalize({ rig: 'skull', hair: 'crop', eyes: 'almond', nose: 'soft', mouth: 'smile', earrings: 'hoop' });
  assert.deepEqual([bone.hair, bone.eyes, bone.nose, bone.mouth, bone.earrings], ['bald', 'glow', 'bone', 'teeth', 'none']);
  const svg = renderAvatar(bone);
  assert.match(svg, /data-layer="skull"><path [^>]* fill="url\(#[\w-]+-skin\)"/);
  assert.match(svg, /data-layer="bone-nose"/);
  assert.match(svg, /data-layer="bone-teeth"/);
  assert.doesNotMatch(svg, /data-layer="(?:front-hair|earring)"/);
  assert.equal(normalize({ rig: 'yokai', ears: 'point' }).ears, 'point');
  assert.equal(normalize({ rig: 'human', eyes: 'hollow' }).eyes, 'almond');
});

test('all editor options render with no dangling or repeated SVG definition IDs', () => {
  for (const rig of Object.keys(rigDefaults)) {
    const base = presets.find(preset => preset.id === rigDefaults[rig]).config;
    for (const part of Object.keys(looks)) {
      for (const choice of Object.keys(partOptions(part, rig))) {
        const avatar = renderAvatar({ ...base, [part]: choice });
        const ids = [...avatar.matchAll(/\bid="([\w-]+)"/g)].map(match => match[1]);
        const uniqueIds = new Set(ids);
        const variant = rig + '/' + part + '/' + choice;
        assert.equal(ids.length, uniqueIds.size, variant);
        for (const [, id] of avatar.matchAll(/url\(#([\w-]+)\)/g)) {
          assert.ok(uniqueIds.has(id), variant + ' missing ' + id);
        }
        assert.doesNotMatch(avatar, /undefined|NaN|Infinity/, variant);
      }
    }
  }
});

test('inline copies can be namespaced without changing the artwork', () => {
  const config = presets[0].config;
  const first = renderAvatar(config, { idPrefix: 'widget-a' });
  const second = renderAvatar(config, { idPrefix: 'widget-b' });
  assert.match(first, /id="widget-a-/);
  assert.match(second, /id="widget-b-/);
  assert.equal(first.replaceAll('widget-a-', 'widget-b-'), second);
  assert.equal(renderAvatar(config), renderAvatar({ ...config }));
});

test('random looks keep locked parts and only choose options from the selected base', () => {
  const start = presets.find(preset => preset.id === 'atelier').config;
  const locked = { rig: true, hair: true, headwear: true };
  let seed = 98413;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    const result = randomAvatar(start, locked, random);
    assert.equal(result.rig, start.rig);
    assert.equal(result.hair, start.hair);
    assert.equal(result.headwear, start.headwear);
    assert.deepEqual(normalize(result), result);
    seen.add(JSON.stringify(result));
  }
  assert.ok(seen.size > 10);
});
