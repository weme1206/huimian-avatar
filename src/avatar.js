import { hairArt } from './hair.js';

const svgEscape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
}[character]));

function path(d, fill, stroke = 'none', width = 1) {
  return d ? '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round"/>' : '';
}

function safeColor(color, fallback) {
  return typeof color === 'string' && /^#[\da-f]{6}$/i.test(color) ? color.toLowerCase() : fallback;
}

function safeChoice(choices, value, fallback) {
  return typeof value === 'string' && Object.hasOwn(choices, value) ? value : fallback;
}

function validateConfig(config) {
  config.presentation = safeChoice({ feminine: 1, masculine: 1, neutral: 1 }, config.presentation, 'neutral');
  config.rig = safeChoice({ human: 1, elf: 1, skull: 1, demon: 1, yokai: 1 }, config.rig, 'human');
  config.age = safeChoice({ youth: 1, adult: 1, elder: 1, none: 1 }, config.age, 'youth');
  config.face = safeChoice({ oval: 1, round: 1, heart: 1, diamond: 1, square: 1, long: 1 }, config.face, 'oval');
  config.ears = safeChoice({ human: 1, point: 1, long: 1, fox: 1, none: 1 }, config.ears, 'human');
  config.hair = safeChoice(hairArt, config.hair, 'side');
  config.brows = safeChoice({ soft: 1, straight: 1, angle: 1, stern: 1, thick: 1, elder: 1, none: 1 }, config.brows, 'soft');
  config.eyes = safeChoice({ almond: 1, round: 1, up: 1, narrow: 1, smile: 1, sleepy: 1, slit: 1, glow: 1, hollow: 1 }, config.eyes, 'almond');
  config.nose = safeChoice({ soft: 1, point: 1, straight: 1, hook: 1, round: 1, bone: 1 }, config.nose, 'soft');
  config.mouth = safeChoice({ smile: 1, neutral: 1, grin: 1, pout: 1, sad: 1, fang: 1, teeth: 1 }, config.mouth, 'smile');
  config.beard = safeChoice({ none: 1, stubble: 1, moustache: 1, goatee: 1, full: 1, sage: 1 }, config.beard, 'none');
  config.earrings = safeChoice({ none: 1, leaf: 1, hoop: 1, stud: 1, chain: 1 }, config.earrings, 'none');
  config.headwear = safeChoice({ none: 1, moon: 1, bow: 1, witch: 1, wizard: 1, pin: 1, horns: 1, hood: 1, circlet: 1, helmet: 1 }, config.headwear, 'none');
  config.collar = safeChoice({ forest: 1, sailor: 1, cloak: 1, armor: 1, robed: 1, linen: 1, knit: 1, leather: 1, kimono: 1, tee: 1 }, config.collar, 'sailor');
  config.markings = safeChoice({ none: 1, freckles: 1, fox: 1, scar: 1, rune: 1, blush: 1 }, config.markings, 'none');
  config.colors = {
    skin: safeColor(config.colors?.skin, '#ffd7c7'),
    hair: safeColor(config.colors?.hair, '#9b78cf'),
    iris: safeColor(config.colors?.iris, '#54c6a2'),
    cloth: safeColor(config.colors?.cloth, '#366364'),
    accent: safeColor(config.colors?.accent, '#ebc77e'),
  };
  config.background = {
    mode: config.background?.mode === 'transparent' ? 'transparent' : 'solid',
    color: safeColor(config.background?.color, '#30244a'),
  };
  return config;
}

function humanFace(shape, skin, line) {
  const shapes = {
    oval: 'M164 157Q170 95 256 91q86 4 92 66l-8 108q-4 52-84 91-80-39-84-91Z',
    round: 'M155 167Q165 89 256 92q91-3 101 75v86q-4 67-101 100-97-33-101-100Z',
    heart: 'M164 147q9-56 92-56t92 56l-10 117q-4 54-82 97-78-43-82-97Z',
    diamond: 'M165 163q7-70 91-72 84 2 91 72l-14 94q-7 58-77 104-70-46-77-104Z',
    square: 'M162 156q13-63 94-64 81 1 94 64l-6 108q-8 57-88 94-80-37-88-94Z',
    long: 'M167 148q6-57 89-59 83 2 89 59l-9 125q-8 54-80 86-72-32-80-86Z',
  };
  return '<path d="' + (shapes[shape] || shapes.heart) + '" fill="' + skin + '" stroke="' + line + '" stroke-width="3"/>';
}

const farHair = {
  side: hairArt.side.back, bob: hairArt.bob.back, pony: hairArt.pony.back,
  waves: hairArt.waves.back, bun: hairArt.bun.back, crop: hairArt.crop.back,
  curtain: hairArt.curtain.back, braid: hairArt.braid.back, spikes: hairArt.spikes.back,
  recede: hairArt.recede.back,
};

function eyeMark(shape, cx, y, scale, iris, line, ghost = false) {
  const w = scale;
  if (ghost) {
    const d = shape === 'hollow'
      ? 'M ' + (cx - w * .55) + ' ' + (y + 14) + ' Q ' + cx + ' ' + (y - 28) + ' ' + (cx + w * .55) + ' ' + (y + 13) + ' Q ' + cx + ' ' + (y + 51) + ' ' + (cx - w * .55) + ' ' + (y + 14) + 'Z'
      : 'M ' + (cx - w * .45) + ' ' + (y + 10) + ' Q ' + cx + ' ' + (y - 33) + ' ' + (cx + w * .45) + ' ' + (y + 10) + ' Q ' + cx + ' ' + (y + 28) + ' ' + (cx - w * .45) + ' ' + (y + 10) + 'Z';
    return '<path d="' + d + '" fill="#211923" stroke="' + line + '" stroke-width="3"/><ellipse cx="' + cx + '" cy="' + (y + 8) + '" rx="' + w * .11 + '" ry="11" fill="' + iris + '"/>';
  }
  const lids = {
    almond: 'M ' + (cx - w / 2) + ' ' + y + ' Q ' + cx + ' ' + (y - 24) + ' ' + (cx + w / 2) + ' ' + (y + 2) + ' Q ' + cx + ' ' + (y + 29) + ' ' + (cx - w / 2) + ' ' + y + 'Z',
    round: 'M ' + (cx - w * .45) + ' ' + (y + 4) + ' Q ' + (cx - w * .35) + ' ' + (y - 27) + ' ' + (cx + w * .28) + ' ' + (y - 9) + ' Q ' + (cx + w * .62) + ' ' + (y + 4) + ' ' + (cx + w * .42) + ' ' + (y + 18) + ' Q ' + cx + ' ' + (y + 35) + ' ' + (cx - w * .42) + ' ' + (y + 18) + 'Z',
    up: 'M ' + (cx - w / 2 - 8) + ' ' + (y + 3) + ' Q ' + cx + ' ' + (y - 20) + ' ' + (cx + w / 2) + ' ' + (y + 5) + ' Q ' + cx + ' ' + (y + 29) + ' ' + (cx - w / 2) + ' ' + (y + 3) + 'Z',
    narrow: 'M ' + (cx - w / 2) + ' ' + y + ' Q ' + cx + ' ' + (y - 13) + ' ' + (cx + w / 2) + ' ' + y + ' Q ' + cx + ' ' + (y + 16) + ' ' + (cx - w / 2) + ' ' + y + 'Z',
    smile: 'M ' + (cx - w / 2) + ' ' + (y + 6) + ' Q ' + cx + ' ' + (y - 20) + ' ' + (cx + w / 2) + ' ' + (y + 6) + ' Q ' + cx + ' ' + (y + 28) + ' ' + (cx - w / 2) + ' ' + (y + 6) + 'Z',
    sleepy: 'M ' + (cx - w / 2) + ' ' + (y + 2) + ' Q ' + cx + ' ' + (y - 11) + ' ' + (cx + w / 2) + ' ' + y + ' Q ' + cx + ' ' + (y + 24) + ' ' + (cx - w / 2) + ' ' + (y + 2) + 'Z',
    slit: 'M ' + (cx - w / 2) + ' ' + (y + 2) + ' Q ' + cx + ' ' + (y - 22) + ' ' + (cx + w / 2) + ' ' + y + ' Q ' + cx + ' ' + (y + 29) + ' ' + (cx - w / 2) + ' ' + (y + 2) + 'Z',
  };
  const d = lids[shape] || lids.almond;
  const fill = shape === 'smile' ? 'none' : '#fff8f1';
  const cxPupil = cx + (shape === 'up' ? 5 : 0);
  return '<path d="' + d + '" fill="' + fill + '" stroke="' + line + '" stroke-width="3.1" stroke-linecap="round"/>' +
    (fill === 'none' ? '' :
      '<ellipse cx="' + cxPupil + '" cy="' + (y + 8) + '" rx="' + (shape === 'narrow' ? 12 : 13) + '" ry="' + (shape === 'narrow' ? 9 : 16) + '" fill="' + iris + '"/>' +
      '<ellipse cx="' + (cxPupil + (shape === 'up' ? 3 : 0)) + '" cy="' + (y + 7) + '" rx="' + (shape === 'slit' ? 2.6 : 5) + '" ry="' + (shape === 'slit' ? 9 : 10) + '" fill="#292239"/>' +
      '<ellipse cx="' + (cxPupil - 4) + '" cy="' + (y + 2) + '" rx="3.4" ry="4.2" fill="#fffaf1"/>' +
      '<ellipse cx="' + (cxPupil + 7) + '" cy="' + (y + 15) + '" rx="1.5" ry="2" fill="#fffaf1"/>');
}

function makeEars(rig, ears, skin, ink) {
  if (rig === 'skull' || ears === 'none') return '';
  if (rig === 'yokai' || ears === 'fox') {
    return '<g stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"><path fill="' + skin + '" d="M164 185 111 75q66 19 95 80Zm184 0 53-110q-66 19-95 80Z"/><path fill="#d98b9a" stroke="none" d="m165 152-28-53 47 55Zm182 0 28-53-47 55Z"/><path fill="' + skin + '" d="M151 222q-35-22-47-2-3 32 50 47Zm210 0q35-22 47-2 3 32-50 47Z"/></g>';
  }
  const triangle = ears === 'point' || ears === 'long';
  return '<g stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"><path fill="' + skin + '" d="' +
    (triangle ? 'M159 226 85 114q81 10 107 87Zm194 0 74-112q-81 10-107 87Z' :
      'M161 223q-31-32-50-10-18 48 49 69Zm190 0q31-32 50-10 18 48-49 69Z') +
    '"/><path fill="#d88591" stroke="none" d="m151 230-43-27 31 50Zm210 0 43-27-31 50Z"/></g>';
}

function makeBrows(shape, cx, y, flipped, color, ink) {
  if (shape === 'none') return '';
  const paths = {
    soft: 'M -30 2 Q 0 -13 30 -1',
    straight: 'M -30 0 Q -1 -4 30 0',
    angle: 'M -30 3 Q -3 -14 27 -2',
    stern: 'M -30 5 -4 -7 30 -3',
    thick: 'M -32 4 Q -3 -13 31 -2',
    elder: 'M -33 7 Q -8 -10 31 -2',
  };
  return '<path d="' + (paths[shape] || paths.soft) + '" transform="translate(' + cx + ' ' + y + ')' +
    (flipped ? ' scale(-1 1)' : '') + '" fill="none" stroke="' + (shape === 'elder' ? '#aaa4a7' : color) + '" stroke-width="' + (shape === 'thick' || shape === 'elder' ? 6 : 4.4) + '" stroke-linecap="round" stroke-linejoin="round"/>';
}

function beardArt(beard, ink, skin) {
  if (beard === 'none') return '';
  const moustache = '<path d="M207 319q-18-20-39-5-10 12 17 17 17-1 25-7 7 6 26 7 28-5 17-17-21-15-39 5-5 6-7 1Z"/>';
  if (beard === 'moustache') return path(moustache, '#aa826d', ink, 2);
  if (beard === 'stubble') return '<path d="M193 321q6 31 63 34 57-3 63-34l-3 37q-33 30-60 29-36-4-59-35Z" fill="' + skin + '" opacity=".38" stroke="none"/>';
  const shapes = {
    goatee: 'M226 331q30 13 60 0l-6 48-24 30-24-30Z',
    full: 'M171 296q-2 67 33 113 20 26 52 36 32-10 52-36 35-46 33-113l-18-7q-3 50-22 70-20 22-45 30-25-8-45-30-19-20-22-70Z',
    sage: 'M170 295q-4 64 34 104 13 15 29 20-12 30 3 76l20 16 20-16q15-46 3-76 16-5 29-20 38-40 34-104l-18-7q-4 49-22 70-20 20-46 28-26-8-46-28-18-21-22-70Z',
  };
  return path(shapes[beard] || '', '#c2a88b', ink, 3) +
    (beard !== 'goatee' ? '<path d="M182 311q6 38 27 56m121-56q-6 38-27 56" fill="none" stroke="#ead5b4" stroke-width="3" stroke-linecap="round"/>' : '') +
    path(moustache, '#9c795f', ink, 2);
}

function noExpression({ rig, age, face, eyes, nose, mouth, beard }) {
  if (rig === 'skull' && eyes === 'hollow' && nose === 'bone' && mouth === 'teeth') return true;
  return age === 'elder' && face === 'long' && eyes === 'sleepy' && nose === 'hook' && mouth === 'sad' && beard === 'none';
}

export function normalize(config = {}) {
  return validateConfig({
    schemaVersion: 1,
    presentation: 'neutral',
    rig: 'human',
    age: 'youth',
    face: 'oval',
    ears: 'human',
    hair: 'side',
    brows: 'soft',
    eyes: 'almond',
    nose: 'soft',
    mouth: 'smile',
    beard: 'none',
    earrings: 'none',
    headwear: 'none',
    collar: 'sailor',
    markings: 'none',
    colors: {
      skin: '#ffd7c7', hair: '#9b78cf', iris: '#54c6a2', cloth: '#366364', accent: '#ebc77e',
    },
    background: { color: '#30244a', mode: 'solid' },
    ...config,
    colors: {
      skin: '#ffd7c7', hair: '#9b78cf', iris: '#54c6a2', cloth: '#366364', accent: '#ebc77e',
      ...config.colors,
    },
    background: { color: '#30244a', mode: 'solid', ...config.background },
  });
}

function renderClothing(config, ink) {
  const fill = config.colors.cloth;
  const gold = config.colors.accent;
  const style = config.collar;
  const shoulders = '<path fill="' + fill + '" stroke="' + ink + '" stroke-width="3" d="M116 512q7-64 46-83l60-24 34 43 34-43 61 24q39 19 45 83Z"/>';
  const colors = {
    armor: '<path fill="#aeb6ca" stroke="' + ink + '" stroke-width="3" d="m204 415 52 47 52-47 27 16-25 47-28-18-26 22-26-22-29 18-24-47Z"/><path d="M229 425l27 33 27-33M233 466h46" fill="none" stroke="' + gold + '" stroke-width="4"/>',
    cloak: '<path fill="#3d355b" stroke="' + ink + '" stroke-width="3" d="m185 401 71 74 71-74 29 25-35 86-65-23-65 23-35-86Z"/><path d="m207 420 49 51 49-51" fill="none" stroke="' + gold + '" stroke-width="4"/>',
    sailor: '<path fill="#f6eee9" stroke="' + ink + '" stroke-width="3" d="m207 411 49 51 49-51 31 17-49 64-31-19-31 19-49-64Z"/><path fill="#593f73" stroke="' + ink + '" stroke-width="3" d="m239 449 17 17 17-17-17 50Z"/>',
    linen: '<path fill="#ebe1d4" stroke="' + ink + '" stroke-width="3" d="m216 407 40 54 40-54 21 18-38 57-23-12-23 12-38-57Z"/><path d="m241 447 15 14 15-14" fill="none" stroke="' + gold + '" stroke-width="4"/>',
    robed: '<path fill="#a59884" stroke="' + ink + '" stroke-width="3" d="m211 405 45 56 45-56 23 20-39 55-29-16-29 16-39-55Z"/><path d="m230 426 26 35 26-35" fill="none" stroke="' + gold + '" stroke-width="5"/>',
    kimono: '<path fill="#eee5dd" stroke="' + ink + '" stroke-width="3" d="m211 405 45 56 45-56 23 20-39 55-29-16-29 16-39-55Z"/><path fill="' + gold + '" d="m229 427 27 34 27-34 9 8-29 40-8-4-8 4-29-40Z"/>',
    forest: '<path fill="' + fill + '" stroke="' + ink + '" stroke-width="3" d="m215 405 41 56 41-56 23 21-38 55-26-13-26 13-38-55Z"/><path d="m229 416 27 34 27-34" fill="none" stroke="' + gold + '" stroke-width="4"/>',
    leather: '<path fill="#644950" stroke="' + ink + '" stroke-width="3" d="m210 407 46 54 46-54 25 22-41 54-30-16-30 16-41-54Z"/><path fill="' + gold + '" d="m242 443 28 0 4 13-32 0Z"/>',
    knit: '<path fill="' + fill + '" stroke="' + ink + '" stroke-width="3" d="m216 405 40 56 40-56 27 19-39 59-28-14-28 14-39-59Z"/><path d="m224 429 11 9m-3 3 11 8m36-17 11-9m-3 23 11-9" stroke="' + gold + '" stroke-width="3"/>',
    tee: '<path fill="' + fill + '" stroke="' + ink + '" stroke-width="3" d="m220 407 36 39 36-39 32 20-37 66-31-15-31 15-37-66Z"/><path fill="none" d="M236 421q20 23 40 0" stroke="' + gold + '" stroke-width="3"/>',
  };
  return shoulders + '<path fill="' + config.colors.skin + '" stroke="' + ink + '" stroke-width="2.5" d="M224 359h64v62q-32 42-64 0Z"/>' + (colors[style] || colors.forest);
}

export function renderAvatar(input = {}) {
  const config = normalize(input);
  const { rig, age, face, ears, hair, brows, eyes, nose, mouth, beard, earrings, headwear, collar, markings, colors } = config;
  const ink = rig === 'skull' ? '#342d36' : '#493548';
  const skin = colors.skin;
  const isBone = rig === 'skull';
  const body = isBone ? '#ede4d5' : skin;
  const palette = {
    ...colors,
    hair: colors.hair,
    iris: eyes === 'glow' ? colors.iris : colors.iris,
    mark: '#ad6573',
  };

  const hairDefinition = hairArt[hair] || hairArt.side;
  let output = '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" role="img" aria-label="' +
    svgEscape(config.label || [config.name || '二次元头像', config.rig].join(' · ')) +
    '" style="color-scheme:light"><defs><linearGradient id="huimian_hair" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="' +
    svgEscape(palette.hair) + '"/><stop offset="1" stop-color="' + svgEscape(darken(palette.hair, .62)) +
    '"/></linearGradient><linearGradient id="huimian_iris" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#e9fffc"/><stop offset=".2" stop-color="' +
    svgEscape(palette.iris) + '"/><stop offset="1" stop-color="' + svgEscape(darken(palette.iris, .46)) +
    '"/></linearGradient><filter id="huimian_blush"><feGaussianBlur stdDeviation="9"/></filter></defs>';
  if (config.background.mode !== 'transparent') {
    output += '<path fill="' + svgEscape(config.background.color) + '" d="M0 0h512v512H0z"/>';
    output += '<circle cx="256" cy="238" r="177" fill="none" stroke="' + svgEscape(colors.accent) +
      '" stroke-opacity=".32" stroke-width="1.5"/><circle cx="256" cy="238" r="186" fill="none" stroke="' + svgEscape(colors.accent) +
      '" stroke-opacity=".10" stroke-width="1"/>';
    output += '<path d="M108 137h7m-3.5-3.5v7m285 64h6m-3-3v6" stroke="' + svgEscape(colors.accent) +
      '" stroke-width="1.8" stroke-linecap="round" opacity=".83"/>';
  }

  const back = farHair[hair];
  if (rig !== 'skull' && back) output += path(back, 'url(#huimian_hair)', ink, 3);
  if (rig === 'skull' && headwear === 'hood') {
    output += '<path d="M115 512q-22-114 18-267Q165 75 255 67q91 8 123 178l15 113-59-6q19-72-6-156-17-72-75-73-58 1-75 73-25 84-6 156l-57 6Z" fill="#514561" stroke="' + ink + '" stroke-width="4"/>';
  }

  output += renderClothing(config, ink);

  output += makeEars(rig, ears, body, ink);
  if (!isBone) output += humanFace(face, body, ink);
  else output += '<path d="M170 192q18-27 38-21m136 21q-18-27-38-21" fill="none" stroke="#b0a394" stroke-width="4" stroke-linecap="round"/>';

  if (!isBone) {
    const freckles = markings === 'freckles' ? '<g fill="#ad6d73"><circle cx="179" cy="293" r="3"/><circle cx="194" cy="300" r="2.5"/><circle cx="213" cy="295" r="2"/><circle cx="333" cy="293" r="3"/><circle cx="318" cy="300" r="2.5"/><circle cx="299" cy="295" r="2"/></g>' : '';
    output += '<ellipse cx="184" cy="292" rx="21" ry="11" fill="#e98c97" opacity="' + (markings === 'blush' ? '.46' : '.24') + '" filter="url(#huimian_blush)"/><ellipse cx="328" cy="292" rx="21" ry="11" fill="#e98c97" opacity="' + (markings === 'blush' ? '.46' : '.24') + '" filter="url(#huimian_blush)"/>' + freckles;
    if (markings === 'scar') output += '<path d="m296 182 22 34-18 28" fill="none" stroke="#a64e56" stroke-width="3.5" stroke-linecap="round"/>';
    if (markings === 'fox') output += '<path d="M143 293q24 6 42-5-7 21-26 30m210-25q-24 6-42-5 7 21 26 30" fill="none" stroke="' + colors.accent + '" stroke-width="4" stroke-linecap="round"/>';
    if (markings === 'rune') output += '<path d="m256 114-9 14 9-3 8 14-4-18 10-4-14-3Z" fill="none" stroke="' + colors.accent + '" stroke-width="3"/>';
  } else {
    output += '<path d="M158 174Q164 89 256 79q92 10 98 95v96q-4 61-98 98-94-37-98-98Z" fill="url(#huimian_iris)" stroke="' + ink + '" stroke-width="4"/>';
    output += '<path d="M169 188q21-15 45-5m129 5q-21-15-45-5m-128 62q7 21 22 23m125-23q-7 21-22 23" fill="none" stroke="#b0a394" stroke-width="4" stroke-linecap="round"/>';
    output += '<path d="M241 224 225 257l16 8 14-8Zm30 0 16 33-16 8-14-8Z" fill="#342d36"/>';
    output += '<path d="m207 293 19-14 14 19 16-22 16 22 14-19 19 14-7 52-21 25-21-18-21 18-21-25Z" fill="#faf4e9" stroke="' + ink + '" stroke-width="3"/>';
    output += '<path d="M225 295v36m30-39v42m30-39v36m-45 1 15 16 15-16" fill="none" stroke="' + ink + '" stroke-width="2"/>';
  }

  if (!isBone) {
    const eyeShape = eyes === 'glow' ? 'slit' : eyes;
    const eye = eyeMark(eyeShape, 198, 241, 59, palette.iris, ink);
    const rightEye = eyeMark(eyeShape, 314, 241, 59, palette.iris, ink, false);
    const expression = noExpression({ rig, age, face, eyes, nose, mouth, beard });
    if (expression) {
      output += '<path d="M171 259q26-37 54 0-24 27-54 0Zm116 0q26-37 54 0-24 27-54 0Z" fill="none" stroke="#8e8c86" stroke-width="4"/>';
    } else if (eyes !== 'hollow') {
      if (brows !== 'none') output += makeBrows(brows, 198, 213, false, ink, ink) + makeBrows(brows, 314, 213, true, ink, ink);
      output += eye + rightEye;
    }
    if (nose === 'hook') output += '<path d="M257 270q-1 24-15 45 6 7 19 4" fill="none" stroke="#a37568" stroke-width="3" stroke-linecap="round"/>';
    else if (nose === 'round') output += '<path d="M249 297q8-10 16 0-3 9-9 8-6-1-7-8Z" fill="#e7ad9d"/>';
    else if (nose === 'bone') output += '<path d="M247 270 235 301l20 10 20-10-12-31Z" fill="' + ink + '"/>';
    else output += '<path d="' + (nose === 'straight' ? 'M256 275v22' : nose === 'point' ? 'M256 273v25l-10 5' : 'M256 278v17') + '" fill="none" stroke="#ac786d" stroke-width="' + (nose === 'straight' ? '4' : '2.8') + '" stroke-linecap="round"/>';
    if (mouth === 'fang') output += '<path d="M227 334q30 19 59 0-1 24-28 25-27-1-31-25Z" fill="#68353c" stroke="' + ink + '" stroke-width="2.5"/><path d="m237 339 8 15 6-12m20-3-7 15-6-12" fill="#fff2de"/>';
    else if (mouth === 'grin') output += '<path d="M225 330q31 25 62 0-1 30-31 31-30-1-31-31Z" fill="#884f52" stroke="' + ink + '" stroke-width="2.5"/><path d="M235 338q22 7 42 0" fill="none" stroke="#fff3e8" stroke-width="4"/>';
    else if (mouth === 'sad') output += '<path d="M233 347q23-23 46 0" fill="none" stroke="#96555a" stroke-width="4" stroke-linecap="round"/>';
    else if (mouth === 'pout') output += '<path d="M237 339q11-3 19 0 8-3 19 0-1 13-19 14-18-1-19-14Z" fill="#bb7376"/>';
    else if (mouth === 'neutral') output += '<path d="M240 342h32" stroke="#96555a" stroke-width="4" stroke-linecap="round"/>';
    else if (mouth === 'teeth') output += '<path d="M228 330h56v23q-28 17-56 0Z" fill="#fff5e6" stroke="' + ink + '" stroke-width="3"/><path d="M246 330v29m18-29v29" stroke="' + ink + '" stroke-width="2"/>';
    else output += '<path d="M236 339q20 13 40 0" fill="none" stroke="#96555a" stroke-width="3.6" stroke-linecap="round"/>';
    output += beardArt(beard, ink, body);
    if (age === 'elder') output += '<path d="m168 277 15 6m161-6-15 6m-145 43 17 6m110-6 17-6" fill="none" stroke="#ac8a83" stroke-width="2" opacity=".7"/>';
    if (age === 'elder' && rig === 'human') output += '<path d="M178 221q19-14 39-2m117 2q-19-14-39-2" fill="none" stroke="#dbd2d0" stroke-width="5" stroke-linecap="round"/>';
  }

  if (hairDefinition?.front) {
    output += path(hairDefinition.front, 'url(#huimian_hair)', ink, 3);
    output += path(hairDefinition.shine, '#f6deff', 'none');
    output += '<path d="' + hairDefinition.lines + '" fill="none" stroke="' + svgEscape(darken(colors.hair, .77)) + '" stroke-width="2.5" stroke-linecap="round" opacity=".85"/>';
    if (age === 'elder' && rig !== 'skull' && ['recede', 'bun', 'crop'].includes(hair)) {
      output += '<path d="M198 127q50-23 105-2m-114 17q13-19 27-25" fill="none" stroke="#fff9ec" stroke-width="5" stroke-linecap="round"/>';
    }
  }

  if (headwear === 'helmet') {
    output += '<path d="M153 160q-5-58 31-87 33 20 72 20t72-20q36 29 31 87l-20-13-8-43-32 27-25-17-18 30-18-30-25 17-32-27-8 43Z" fill="#aeb6ca" stroke="' + ink + '" stroke-width="4"/><path d="m248 104 8-12 8 12-8 16Z" fill="' + colors.accent + '"/>';
  }

  if (earrings !== 'none' && rig !== 'skull') {
    const shape = earrings === 'stud' ? '<circle cy="285" r="7" fill="' + colors.accent + '"/>' :
      earrings === 'hoop' ? '<circle cy="305" r="11" fill="none" stroke="' + colors.accent + '" stroke-width="5"/>' :
        '<path d="M0 5Q18 18 0 43-17 23 0 5Z" fill="' + colors.accent + '"/>';
    output += '<g transform="translate(155 282)" stroke="' + ink + '" stroke-width="2">' + (earrings === 'stud' ? '' : '<circle cy="284" r="6" transform="translate(0 -282)" fill="' + colors.accent + '"/>') + shape + '</g>';
    output += '<g transform="translate(357 282) scale(-1 1)" stroke="' + ink + '" stroke-width="2">' + (earrings === 'stud' ? '' : '<circle cy="284" r="6" transform="translate(0 -282)" fill="' + colors.accent + '"/>') + shape + '</g>';
  }

  if (headwear === 'witch' || headwear === 'wizard') {
    output += '<path d="M97 137q30-16 66-11l93-105 92 105q42-3 67 12-116 35-318-1Z" fill="' + (headwear === 'witch' ? '#36314e' : '#666067') + '" stroke="' + ink + '" stroke-width="4"/><path d="M153 129q100 14 210 0" fill="none" stroke="' + colors.accent + '" stroke-width="4"/>';
    if (headwear === 'witch') output += '<path d="M252 112c-17-12-8-31 4-31-7 15 5 17 14 18-5 14-9 16-18 13Z" fill="' + colors.accent + '"/><circle cx="274" cy="98" r="4" fill="#fff2bd"/>';
  } else if (headwear === 'hood' && rig !== 'skull') {
    output += '<path d="M140 187q4-101 116-104 112 3 116 104l-28-15q-6-66-88-72-82 6-88 72Z" fill="#504665" stroke="' + ink + '" stroke-width="4"/>';
  } else if (headwear === 'helmet') {
    output += '<path d="M155 171q0-107 101-109 101 2 101 109l-28-16q-23-24-73-22-50-2-73 22Z" fill="#aeb6ca" stroke="' + ink + '" stroke-width="4"/><path d="M179 157q77-13 154 0m-77-92v22" fill="none" stroke="' + colors.accent + '" stroke-width="4"/>';
  } else if (headwear === 'horns') {
    output += '<path d="M160 179Q124 153 147 101q14 32 39 36Zm192 0q36-26 13-78-14 32-39 36Z" fill="#efe0d0" stroke="' + ink + '" stroke-width="4"/>';
  } else if (headwear === 'bow') {
    output += '<path d="M246 112q-45-42-48-12-1 30 46 24l12-9 12 9q47 6 46-24-3-30-48 12l-10 8Z" fill="' + colors.accent + '" stroke="' + ink + '" stroke-width="3"/>';
  } else if (headwear === 'pin' || headwear === 'moon' || headwear === 'circlet') {
    if (headwear === 'moon') output += '<path d="M333 115a17 17 0 1 0 20 19 20 20 0 0 1-20-19Z" fill="' + colors.accent + '" stroke="' + ink + '" stroke-width="2"/><path d="m359 124 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#fff2c4"/>';
    else if (headwear === 'pin') output += '<path d="m310 105 72-48" stroke="' + colors.accent + '" stroke-width="5" stroke-linecap="round"/><path d="m311 105-8-12 17 4" fill="' + colors.accent + '"/>';
    else output += '<path d="M166 130q90-55 180 0" fill="none" stroke="' + colors.accent + '" stroke-width="5"/><circle cx="256" cy="92" r="8" fill="' + colors.accent + '"/>';
  }

  if (rig === 'yokai' && headwear === 'none') output += '<path d="M142 151q-24-58-4-88 17 38 48 55m184 33q24-58 4-88-17 38-48 55" fill="none" stroke="' + ink + '" stroke-width="4"/>';
  if (headwear === 'hood' && rig !== 'skull') {
    output += '<path d="M102 512q-10-126 30-285Q165 75 256 67q91 8 124 160l29 285-73-9 8-106q-25-91-88-95-63 4-88 95l8 106Z" fill="#44394f" fill-opacity=".79" stroke="' + ink + '" stroke-width="4"/><path d="M194 151q18-63 62-65 44 2 62 65" fill="none" stroke="#b6a5c3" stroke-opacity=".45" stroke-width="3"/>';
  }
  if (headwear === 'hood') {
    output += '<path d="M174 183q8-91 82-102 74 11 82 102-24-57-82-59-58 2-82 59Z" fill="#574966" fill-opacity=".84" stroke="' + ink + '" stroke-width="3"/>';
  }
  output += '</svg>';
  return output;
}

function darken(hex, amount = .62) {
  if (!/^#[\da-f]{6}$/i.test(hex)) return '#423749';
  const value = Number.parseInt(hex.slice(1), 16);
  return '#' + [16, 8, 0].map(shift =>
    Math.round(((value >> shift) & 255) * amount).toString(16).padStart(2, '0')).join('');
}

export default renderAvatar;
