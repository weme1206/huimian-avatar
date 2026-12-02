import assert from 'node:assert/strict';
import test from 'node:test';
import { colorThemes, looks, partOptions, palettes, presets, rigDefaults } from '../src/catalog.js';
import { normalize, renderAvatar } from '../src/avatar.js';

test('covers five fantasy bases and eleven named character archetypes', () => {
  assert.equal(presets.length, 11);
  for (const rig of Object.keys(rigDefaults)) {
    assert.ok(presets.some(preset => preset.config.rig === rig), 'Missing base: ' + rig);
  }
  for (const preset of presets) {
    for (const part of ['presentation', 'age', 'face', 'ears', 'hair', 'brows', 'eyes', 'nose', 'mouth', 'beard', 'earrings', 'headwear', 'collar', 'markings']) {
      assert.ok(Object.hasOwn(looks[part], preset.config[part]), preset.id + ': invalid ' + part);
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
  assert.match(opaque, new RegExp(avatar.background.color));
  avatar.background.mode = 'transparent';
  const transparent = renderAvatar(avatar);
  assert.doesNotMatch(transparent, /<path fill="#30244a" d="M0 0h512v512H0z"/);
  assert.match(transparent, /aria-label=/);
  assert.match(transparent, /fill="#fff8f1"/);
});

test('escapes accessible alt text and returns a self-contained, downloadable SVG', () => {
  const svg = renderAvatar({ label: '<img src=x onerror=alert(1)>' });
  assert.doesNotMatch(svg, /aria-label="<img/);
  assert.match(svg, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(svg, /xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /<linearGradient id="huimian_hair"/);
  assert.match(svg, /fill="url\(#huimian_hair\)"/);
});

test('renders each supported human eye shape and palette as a distinct character', () => {
  const eyes = ['almond', 'round', 'up', 'narrow', 'smile', 'sleepy', 'slit'];
  const renders = eyes.map(eye => renderAvatar({ ...presets[0].config, eyes: eye }));
  assert.equal(new Set(renders).size, eyes.length);
  const withColor = renderAvatar({ ...presets[0].config, colors: { ...presets[0].config.colors, hair: '#3c86a8', iris: '#df805e' } });
  assert.match(withColor, /stop-color="#3c86a8"/);
  assert.match(withColor, /stop-color="#df805e"/);
});

test('normalizes third-party configurations without allowing arbitrary SVG color injection', () => {
  const avatar = renderAvatar({
    ...presets[0].config,
    eyes: '<script>',
    rig: 'unknown-rig',
    colors: { hair: 'url(javascript:alert(1))' },
    background: { color: 'url(javascript:alert(1))' },
  });
  assert.match(avatar, /stop-color="#9b78cf"/);
  assert.match(avatar, /fill="#30244a"/);
  assert.doesNotMatch(avatar, /javascript:|url\(javascript/);
});
