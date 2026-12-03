import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderAvatar } from '../src/avatar.js';
import { looks, partOptions } from '../src/catalog.js';
import { availableTags, avatarTags, canonicalTag, colorFields, partTags, taggedOptions } from '../src/part-tags.js';
import { generateRandomAvatar, inspectRandomConstraints } from '../src/random.js';
import { affinityDimensions, createAffinityModel, createAffinityScorer, partVector, tagAffinity, tagVector } from '../src/tag-vectors.js';

function seededRandom(seed = 1) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
}

function verifyOptions(config) {
  for (const field of Object.keys(looks)) {
    assert.ok(Object.hasOwn(partOptions(field, config.rig), config[field]), field + ': ' + config[field]);
  }
}

test('all existing options are tagged and identity choices have one specific tag each', () => {
  for (const [field, options] of Object.entries(taggedOptions)) {
    const known = availableTags(field);
    for (const id of Object.keys(options)) {
      const { specific, general } = partTags(field, id);
      assert.ok(specific.length, field + ': ' + id);
      assert.ok(specific.every(tag => known.specific.includes(tag)), field + ': ' + id);
      assert.ok(general.every(tag => known.general.includes(tag)), field + ': ' + id);
      if (['presentation', 'rig', 'age'].includes(field)) assert.equal(specific.length, 1);
    }
  }
  assert.equal(canonicalTag('rig', '人族'), partTags('rig', 'human').specific[0]);
  assert.equal(canonicalTag('presentation', '男'), partTags('presentation', 'masculine').specific[0]);
});

test('tags include broader color traits, overlapping styles, and inherited terms', () => {
  const white = partTags('hairColor', '#D2D7EE');
  assert.ok(white.specific.includes('白色') && white.specific.includes('浅色'));
  const cyan = partTags('skinColor', '#00FFEE');
  assert.ok(cyan.specific.includes('青色') && cyan.general.includes('奇异'));
  assert.ok(partTags('face', 'long').specific.includes('瘦'));
  assert.ok(partTags('face', 'round').specific.includes('胖'));
  const gown = partTags('collar', 'gown').general;
  assert.ok(['贵族', '昂贵', '王室', '西幻', '奇幻'].every(tag => gown.includes(tag)));
  assert.ok(!partTags('collar', 'tux').general.includes('贵族'));
});

test('all selectable tags have weighted trait vectors and scoped terms stay distinct', () => {
  assert.ok(affinityDimensions.length >= 30);
  assert.ok(new Set(affinityDimensions.map(({ weight }) => weight)).size > 10);
  for (const field of ['general', ...Object.keys(taggedOptions)]) {
    const { specific, general } = availableTags(field);
    for (const tag of [...specific, ...general]) {
      const vector = tagVector({ field, tag });
      assert.equal(vector?.length, affinityDimensions.length, field + ' / ' + tag);
      assert.ok(vector.some(Boolean) && vector.every(value => Number.isFinite(value) && Math.abs(value) <= 1), tag);
    }
  }
  const bare = { field: 'beard', tag: '无胡须' };
  const noGlasses = { field: 'eyewear', tag: '无' };
  assert.ok(tagAffinity('少女', bare) > tagAffinity('少女', noGlasses) + 40);
  assert.equal(tagAffinity('少女', bare), tagAffinity(bare, '少女'));
  assert.ok(tagAffinity('贵族', '公主') > 60);
  assert.ok(tagAffinity('贵族', '乞丐') < -50);
  assert.ok(partTags('headwear', 'tiara').general.includes('公主'));
  const score = createAffinityScorer(['少女', '贵族']);
  assert.ok(score('collar', 'gown') > score('collar', 'rags') + 1);
});

test('adding coordinated outfits updates a part without assigning roles to skin or geometry', () => {
  const prior = createAffinityModel([]);
  const adapted = createAffinityModel([
    { group: 'tech', traits: ['航空', '机能'], choices: { headwear: 'beret', backwear: 'jetpack', eyewear: 'aviators', skinColor: '#aa7154' } },
    { group: 'tech', traits: ['航空', '机能'], choices: { headwear: 'beret', collar: 'flight', eyewear: 'aviators', skinColor: '#aa7154' } },
    { group: 'east', traits: ['古风', '祈福'], choices: { headwear: 'pin', collar: 'hanfu', earrings: 'talisman' } },
    { group: 'daily', traits: ['日常', '温暖'], choices: { headwear: 'bandana', collar: 'shawl', eyewear: 'round' } },
  ]);
  const axis = id => affinityDimensions.findIndex(dimension => dimension.id === id);
  const original = prior.partVector('headwear', 'beret');
  const recalibrated = adapted.partVector('headwear', 'beret');
  assert.ok(recalibrated[axis('aviation')] > original[axis('aviation')] + .2);
  assert.equal(recalibrated[axis('featureSize')], original[axis('featureSize')]);
  assert.deepEqual(adapted.partVector('skinColor', '#aa7154'), prior.partVector('skinColor', '#aa7154'));
  assert.deepEqual(partVector('accentColor', '#FFF4D9'), partVector('accentColor', '#fff4d9'));
});

test('the default corpus improves cross-part rankings in different genres', () => {
  const prior = createAffinityModel([]);
  for (const [anchors, field, related, other] of [
    [['潜水', '海洋'], 'eyewear', 'visor', 'monocle'],
    [['园艺', '手作'], 'headwear', 'wreath', 'goggles'],
    [['怪谈', '人偶'], 'headwear', 'chapelVeil', 'astronaut'],
    [['祈福', '和风'], 'eyewear', 'blindfold', 'thin'],
  ]) {
    const score = createAffinityScorer(anchors);
    const initial = prior.createAffinityScorer(anchors);
    const gap = score(field, related) - score(field, other);
    assert.ok(gap > .25 && gap > initial(field, related) - initial(field, other) + .08, anchors.join(' / '));
  }
});

test('color labels in the picker can actually generate matching colors', () => {
  for (const [field, colorKey] of Object.entries(colorFields)) {
    const groups = availableTags(field);
    for (const [kind, tags] of Object.entries(groups)) {
      for (const tag of tags) {
        const { config, issues } = generateRandomAvatar({ [field]: { include: [tag] } });
        assert.deepEqual(issues, [], field + ': ' + tag);
        const color = colorKey === 'background' ? config.background.color : config.colors[colorKey];
        assert.ok(partTags(field, color)[kind].includes(tag), field + ': ' + tag);
      }
    }
  }
  for (const [field, tag] of [['irisColor', '白色'], ['hairColor', '霓虹'], ['skinColor', '青色']]) {
    assert.ok(availableTags(field).specific.includes(tag) || availableTags(field).general.includes(tag));
  }
});

test('a full request combines several include/exclude tags and precise choices across fields', () => {
  const constraints = {
    presentation: { value: '男' },
    rig: { include: ['人族'] },
    hair: { exclude: ['短发'] },
    hairColor: { exclude: ['浅色'] },
    collar: { include: ['少女', '昂贵'], exclude: ['古风'] },
    general: { include: ['常规'] },
    eyewear: { value: '无' },
    eyes: { include: ['大'] },
    irisColor: { value: '#569CD6' },
  };
  const random = seededRandom(862);
  for (let i = 0; i < 35; i++) {
    const { config, issues } = generateRandomAvatar(constraints, random);
    assert.deepEqual(issues, []);
    assert.equal(config.presentation, 'masculine');
    assert.equal(config.rig, 'human');
    assert.equal(config.eyewear, 'none');
    assert.equal(config.colors.iris, '#569cd6');
    const { parts, general } = avatarTags(config);
    assert.ok(!parts.hair.specific.includes('短发'));
    assert.ok(!parts.hairColor.specific.includes('浅色'));
    assert.ok(parts.eyes.specific.includes('大'));
    assert.ok(parts.collar.general.includes('少女') && parts.collar.general.includes('昂贵'));
    assert.ok(!parts.collar.general.includes('古风'));
    assert.ok(general.includes('常规') && !general.includes('奇异'));
    verifyOptions(config);
  }
});

test('specific values still have to satisfy both sets of tags', () => {
  const exact = { hair: { value: '侧分长发', include: ['长发'], exclude: ['短发'] } };
  assert.equal(generateRandomAvatar(exact).config.hair, 'side');
  const invalid = generateRandomAvatar({ hairColor: { value: '#FFFFFF', exclude: ['浅色'] } });
  assert.equal(invalid.config, null);
  assert.match(invalid.issues.join(' '), /发色/);
  const malformed = generateRandomAvatar({ irisColor: { value: '#xyz' } });
  assert.equal(malformed.config, null);
  assert.match(malformed.issues.join(' '), /HEX/);
  const incompatible = generateRandomAvatar({ rig: { value: 'skull' }, hair: { value: 'side' } });
  assert.equal(incompatible.config, null);
  assert.match(incompatible.issues.join(' '), /种族/);
});

test('global constraints account for tags that can only come from one slot', () => {
  const constraints = { general: { include: ['居家', '贫民'] } };
  for (const tag of constraints.general.include) {
    assert.ok(inspectRandomConstraints({ general: { include: [tag] } }).rigs.length);
  }
  assert.equal(generateRandomAvatar(constraints).config, null);
  const compatible = { general: { include: ['军装', '厨师'], exclude: ['古风'] } };
  const random = seededRandom(72);
  for (let i = 0; i < 20; i++) {
    const { config, issues } = generateRandomAvatar(compatible, random);
    assert.deepEqual(issues, []);
    const { general } = avatarTags(config);
    assert.ok(general.includes('军装') && general.includes('厨师') && !general.includes('古风'));
  }
  const unusual = generateRandomAvatar({ general: { exclude: ['常规'] } });
  assert.ok(avatarTags(unusual.config).general.includes('奇异'));
  const conflicting = generateRandomAvatar({ general: { include: ['常规', '奇异'] } });
  assert.equal(conflicting.config, null);
});

test('every affinity uses staged identity-first generation', () => {
  const constraints = { rig: { value: 'human' }, hair: { exclude: ['短发'] } };
  const beards = Object.keys(partOptions('beard', 'human'));
  for (const [index, beard] of beards.entries()) {
    const random = () => (index + .5) / beards.length;
    const normal = generateRandomAvatar(constraints, random);
    assert.equal(normal.config.beard, beard);
    const zero = generateRandomAvatar(constraints, { affinity: 0, random });
    assert.deepEqual(zero, normal);
  }
  const withTags = { ...constraints, general: { include: ['少女', '贵族'] } };
  assert.deepEqual(generateRandomAvatar(withTags, { affinity: 0, random: seededRandom(37) }),
    generateRandomAvatar(withTags, seededRandom(37)));

  for (const affinity of [-100, -35, 0, 35, 100]) {
    let seed = 19 + affinity + 100;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
    for (let index = 0; index < 24; index++) {
      const { config, issues } = generateRandomAvatar(constraints, { affinity, random });
      assert.deepEqual(issues, []);
      assert.equal(config.rig, 'human');
      assert.ok(config.presentation);
    }
  }
});

test('signed affinity changes thematic frequencies without breaking fixed values or filters', () => {
  const constraints = {
    general: { include: ['少女', '贵族'] }, rig: { include: ['人族'] },
    hair: { exclude: ['短发'] }, eyewear: { value: '无' }, irisColor: { value: '#569CD6' },
  };
  const draws = 220;
  const results = [-100, 0, 100].map(affinity => {
    const random = seededRandom(861662);
    const counts = { beard: 0, princess: 0, beggar: 0 };
    for (let i = 0; i < draws; i++) {
      const { config, issues } = generateRandomAvatar(constraints, { affinity, random });
      assert.deepEqual(issues, []);
      const { general, parts } = avatarTags(config);
      assert.ok(general.includes('少女') && general.includes('贵族'));
      assert.equal(config.rig, 'human');
      assert.equal(config.eyewear, 'none');
      assert.equal(config.colors.iris, '#569cd6');
      assert.ok(!parts.hair.specific.includes('短发'));
      counts.beard += config.beard === 'none';
      counts.princess += general.includes('公主');
      counts.beggar += general.includes('乞丐');
    }
    return counts;
  });
  const [negative, neutral, positive] = results;
  assert.ok(positive.beard > .85 * draws && negative.beard < .85 * draws);
  assert.ok(positive.princess > neutral.princess && neutral.princess > negative.princess);
  assert.ok(negative.beggar > neutral.beggar + .1 * draws);
  const fixed = { general: { include: ['少女', '贵族'] }, beard: { value: 'full' } };
  assert.equal(generateRandomAvatar(fixed, { affinity: 100, random: seededRandom(76) }).config.beard, 'full');
});

test('unfiltered randomization samples all races and renders compatible options', () => {
  const random = seededRandom(389);
  const seen = new Set();
  assert.deepEqual(inspectRandomConstraints().rigs, Object.keys(looks.rig));
  for (let i = 0; i < 50; i++) {
    const { config, issues } = generateRandomAvatar({}, random);
    assert.deepEqual(issues, []);
    verifyOptions(config);
    assert.match(renderAvatar(config), /^<svg\b/);
    seen.add(config.rig);
  }
  assert.equal(seen.size, Object.keys(looks.rig).length);
});

test('affinity generation is staged: identity guides later anatomy', () => {
  const constraints = { general: { include: ['少女', '贵族'] }, rig: { include: ['人族'] } };
  const draws = 180;
  const counts = { positive: 0, negative: 0 };
  for (const [label, affinity] of [['positive', 100], ['negative', -100]]) {
    let seed = 9921;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
    for (let index = 0; index < draws; index++) {
      const { config, issues } = generateRandomAvatar(constraints, { affinity, random });
      assert.deepEqual(issues, []);
      assert.equal(config.rig, 'human');
      counts[label] += config.beard === 'none';
    }
  }
  assert.ok(counts.positive > counts.negative + draws * .2);
});

test('undead affinity no longer makes blindfold the default accessory', () => {
  let seed = 12345;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  let blindfolds = 0;
  for (let index = 0; index < 240; index++) {
    const { config, issues } = generateRandomAvatar({ general: { include: ['亡灵'] } }, { affinity: 100, random });
    assert.deepEqual(issues, []);
    blindfolds += config.eyewear === 'blindfold';
  }
  assert.ok(blindfolds < 50);
});
