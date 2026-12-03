import assert from 'node:assert/strict';
import test from 'node:test';
import { colorThemes, looks, partOptions, palettes, presetGroups, presets, rigDefaults, searchPresets } from '../src/catalog.js';
import { createStarterAvatar, normalize, renderAvatar, switchRig } from '../src/avatar.js';
import { randomAvatar } from '../src/random.js';

const configFor = id => presets.find(preset => preset.id === id).config;

test('the starter is a human neutral face with no optional artwork', () => {
  const starter = createStarterAvatar();
  assert.deepEqual([starter.rig, starter.presentation, starter.hair], ['human', 'neutral', 'bald']);
  for (const part of ['headwear', 'earrings', 'eyewear', 'backwear', 'beard', 'markings', 'collar']) {
    assert.equal(starter[part], 'none', part);
  }
  assert.equal(starter.background.mode, 'transparent');
  assert.deepEqual(normalize(starter), starter);
  const svg = renderAvatar(starter);
  for (const layer of ['neck', 'face', 'ear', 'eye', 'brow', 'nose', 'mouth']) {
    assert.match(svg, new RegExp('data-layer="' + layer + '"'));
  }
  assert.doesNotMatch(svg, /data-layer="(?:back-hair|front-hair|collar|shoulders|hat|beard|earring|eyewear|backwear)"/);
});

test('presets cover every base and use parts that the editor can select', () => {
  assert.deepEqual(Object.keys(rigDefaults).sort(), Object.keys(looks.rig).sort());
  assert.equal(new Set(presets.map(preset => preset.id)).size, presets.length);
  for (const [rig, start] of Object.entries(rigDefaults)) {
    assert.equal(configFor(start).rig, rig, 'Missing or invalid base: ' + rig);
    assert.equal(normalize({ rig }).rig, rig);
  }
  for (const preset of presets) {
    assert.ok(Object.hasOwn(presetGroups, preset.group), 'Missing preset group: ' + preset.id);
    for (const part of Object.keys(looks)) {
      assert.ok(Object.hasOwn(partOptions(part, preset.config.rig), preset.config[part]), preset.id + ': invalid ' + part);
    }
    assert.deepEqual(normalize(preset.config), preset.config, preset.id);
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

test('renames the yokai label and keeps earlier fox saves readable', () => {
  assert.deepEqual(Object.keys(partOptions('ears', 'elf')), ['human', 'point', 'long']);
  for (const choice of ['fox', 'point', 'human']) assert.ok(Object.hasOwn(partOptions('ears', 'yokai'), choice));
  assert.equal(looks.rig.yokai, '妖族');
  const { eyewear, backwear, ...oldSave } = configFor('fox');
  assert.equal(oldSave.ears, 'fox');
  assert.deepEqual(normalize(oldSave), configFor('fox'));
  assert.equal(eyewear, 'none');
  assert.equal(backwear, 'none');
});

test('finds requested archetypes by name or alias and combines filters', () => {
  const requested = ['猫女', '狐娘', '狼女', '龙女', '天使', '上帝', '机器人', '机器少女', '外星人',
    '魅魔', '地精', '哥布林', '乞丐', '神秘人', '贵族', '平民', '公主', '王子', '国王', '赛博', '甜妹',
    '御姐', '学生', '老师', '科学家', '魔术师', '医生', '科技', '土豪', '僵尸'];
  for (const query of requested) assert.ok(searchPresets({ query }).length, query);
  assert.deepEqual(searchPresets({ query: '上帝', rig: 'divine' }).map(preset => preset.id), ['creator']);
  assert.deepEqual(searchPresets({ query: '国王 星际', rig: 'alien', group: 'tech' }).map(preset => preset.id), ['alien-royal']);
  assert.deepEqual(searchPresets({ query: '猫女', rig: 'skull' }), []);
});

test('swaps race anatomy while keeping independent wardrobe and eyewear', () => {
  let character = { ...configFor('doctor'), headwear: 'crown' };
  for (const [rig, ears, eyes] of [['beast', 'cat', 'slit'], ['divine', 'human', 'radiant'],
    ['mechanical', 'servo', 'optic'], ['alien', 'fin', 'cyclops'], ['skull', 'none', 'glow']]) {
    character = switchRig(character, rig);
    assert.deepEqual([character.rig, character.ears, character.eyes], [rig, ears, eyes]);
    assert.deepEqual([character.collar, character.eyewear, character.headwear], ['medic', 'thin', 'crown']);
    const svg = renderAvatar(character);
    for (const [layer, part] of [['collar', 'medic'], ['hat', 'crown'], ['eyewear', 'thin']]) {
      assert.ok(svg.includes('data-layer="' + layer + '" data-choice="' + part + '"'), rig + '/' + part);
    }
  }
});

test('mixes alien eyes, noses and mouths independently and renders their geometry', () => {
  const base = configFor('cyclops');
  const noIds = svg => svg.replaceAll(/huimian-[\da-z]+-[\da-z]+-/g, 'portrait-');
  const shapes = new Set();
  for (const [eyes, count] of [['cyclops', 1], ['triad', 3], ['asym', 2], ['compound', 2]]) {
    const alien = normalize({ ...base, eyes, nose: 'beak', mouth: 'seam', backwear: 'feather' });
    assert.deepEqual([alien.eyes, alien.nose, alien.mouth], [eyes, 'beak', 'seam']);
    const svg = noIds(renderAvatar(alien));
    assert.equal(svg.match(/data-layer="eye"/g)?.length, count);
    assert.match(svg, /data-layer="backwear" data-choice="feather"/);
    assert.match(svg, /data-layer="nose"/);
    assert.match(svg, /data-layer="mouth"/);
    shapes.add(svg);
  }
  assert.equal(shapes.size, 4);
  assert.doesNotMatch(renderAvatar({ ...base, eyes: 'triad', nose: 'beak', mouth: 'seam' }), /undefined|NaN/);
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

test('headwear leaves each underlying hair and ear layer intact', () => {
  const supportedLayers = new Set(['back-hair', 'front-hair', 'ear', 'earring']);
  const underlyingParts = svg => {
    const groups = [];
    let depth = 0;
    let start = -1;
    for (const match of svg.matchAll(/<(\/?)(?:g)(?=[\s>])[^>]*>/g)) {
      if (!match[1]) {
        const layer = match[0].match(/data-layer="([\w-]+)"/)?.[1];
        if (depth === 0 && supportedLayers.has(layer)) start = match.index;
        depth++;
      } else if (--depth === 0 && start !== -1) {
        groups.push(svg.slice(start, match.index + match[0].length));
        start = -1;
      }
    }
    // Definition IDs change with each config. Compare the actual SVG paths and attributes.
    return groups.map(group => group.replace(/huimian-[\da-z]+-[\da-z]+-/g, 'portrait-'));
  };

  for (const id of ['officer', 'foxgirl', 'dragongirl', 'robot']) {
    const base = { ...configFor(id), earrings: 'chain' };
    for (const hair of Object.keys(partOptions('hair', base.rig))) {
      const config = { ...base, hair, headwear: 'none' };
      const original = underlyingParts(renderAvatar(config));
      if (hair !== 'bald') {
        assert.ok(original.some(group => group.startsWith('<g data-layer="front-hair"')), id + '/' + hair);
        assert.ok(original.some(group => group.startsWith('<g data-layer="back-hair"')), id + '/' + hair);
      }
      for (const headwear of Object.keys(partOptions('headwear', config.rig))) {
        if (headwear === 'none') continue;
        assert.deepEqual(underlyingParts(renderAvatar({ ...config, headwear })), original, id + '/' + hair + '/' + headwear);
      }
    }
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

test('blindfold covers the full skull socket band', () => {
  const svg = renderAvatar({
    rig: 'skull', presentation: 'neutral', age: 'none', face: 'diamond', ears: 'none', hair: 'bald',
    brows: 'none', eyes: 'hollow', nose: 'bone', mouth: 'teeth', beard: 'none', earrings: 'none',
    headwear: 'none', collar: 'cloak', markings: 'none', eyewear: 'blindfold', backwear: 'none',
  });
  assert.match(svg, /data-layer="eyewear"[^>]*data-choice="blindfold"/);
  assert.match(svg, /M-113-42q55-20 113-8 58-12 113-8l10 72/);
  assert.match(renderAvatar({
    rig: 'human', presentation: 'feminine', age: 'youth', face: 'round', ears: 'human', hair: 'bald',
    brows: 'soft', eyes: 'round', nose: 'soft', mouth: 'smile', beard: 'none', earrings: 'none',
    headwear: 'none', collar: 'none', markings: 'none', eyewear: 'blindfold', backwear: 'none',
  }), /M-109-29q55-17 109-6 55-11 109-6l9 56/);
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

test('quick random samples independent parts and keeps locked, non-preset options', () => {
  const start = createStarterAvatar();
  const locked = { rig: true, hair: true, collar: true };
  let seed = 98413;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const eyeShapes = new Set();
  const headwear = new Set();
  for (let i = 0; i < 40; i++) {
    const result = randomAvatar(start, locked, random);
    assert.equal(result.rig, start.rig);
    assert.equal(result.hair, start.hair);
    assert.equal(result.collar, start.collar);
    assert.deepEqual(normalize(result), result);
    eyeShapes.add(result.eyes);
    headwear.add(result.headwear);
  }
  assert.ok(eyeShapes.size > 4);
  assert.ok(headwear.size > 8);
});
