import { jewel, line, mix, path, ref, star } from './paint.js';

const heads = {
  oval: 'M151 216C142 138 180 89 255 88c79-1 118 54 106 134l-5 40c-5 36-29 63-60 83-16 11-29 17-40 17s-26-7-42-18c-35-23-56-51-59-84Z',
  round: 'M144 216C137 143 179 92 256 92c78 0 120 51 112 124l-3 34c-4 42-24 68-63 88-19 10-33 16-46 16-17 0-33-6-51-17-36-21-58-48-60-86Z',
  heart: 'M147 215C138 141 181 90 256 90c77 0 119 51 109 125l-6 41c-4 31-24 55-55 77-20 14-34 27-48 27-13 0-29-12-50-28-30-22-50-46-54-76Z',
  diamond: 'M151 213C143 143 182 90 256 89c77 0 115 53 105 125l4 34c-4 15-12 34-24 49-19 24-61 64-85 64-21 0-67-41-86-66-13-17-20-31-23-47Z',
  square: 'M147 211C140 143 184 90 256 90c75 0 116 51 108 120l-4 51c-2 23-7 48-28 66-17 14-51 33-76 34-24 0-56-18-75-34-20-17-26-39-29-65Z',
  long: 'M153 214C145 141 182 87 255 86c74 0 113 55 105 128l-6 52c-4 36-21 63-47 84-20 17-38 24-51 24s-32-8-51-24c-26-22-42-50-47-84Z',
};

export function faceAnchors(config) {
  const { face, age, presentation, rig } = config;
  const younger = age === 'youth';
  return {
    eyeX: face === 'long' ? 50 : face === 'square' || face === 'round' ? 56 : 53,
    eyeY: face === 'long' ? 247 : younger ? 249 : 241,
    eyeW: presentation === 'masculine' ? .9 : 1,
    eyeH: presentation === 'masculine' ? .83 : younger ? 1.08 : age === 'elder' ? .85 : .96,
    earX: face === 'round' || face === 'square' ? 155 : 160,
    earY: face === 'long' ? 251 : younger ? 250 : 244,
    noseY: face === 'long' ? 288 : 283,
    mouthY: face === 'long' ? 322 : 312,
    neck: rig === 'skull' ? 30 : presentation === 'masculine' || face === 'square' ? 37 : 29,
  };
}

const eyeShapes = {
  almond: ['M-34 2C-25-16-4-24 15-15 24-11 30-5 34 0', 'C23 13-8 24-25 12Q-31 8-34 2Z', 18, 22, 0],
  round: ['M-34 2C-31-16-18-25-4-25 14-25 27-15 34-1', 'C27 20-4 27-24 16Q-32 11-34 2Z', 19, 24, 1],
  up: ['M-37-6C-24-22-6-24 13-16 24-11 30-4 34 2', 'C25 10 5 20-16 16-28 14-34 6-37-6Z', 18, 22, -1],
  narrow: ['M-34 0C-22-11-4-14 11-9 22-6 28-2 34 3', 'C20 11 3 15-14 13-25 12-31 7-34 0Z', 15, 18, 0],
  sleepy: ['M-34 2C-18-8 0-9 15-5 24-3 30 1 34 5', 'C25 16 5 19-13 15-23 13-31 8-34 2Z', 16, 19, 3],
  slit: ['M-35-5C-20-20-4-19 13-12 23-8 30-3 34 3', 'C23 16-8 21-26 13Q-32 7-35-5Z', 17, 21, 0],
  star: ['M-34-1C-27-17-13-24 3-23 16-21 26-11 34 0', 'C24 16-4 23-24 14Q-32 9-34-1Z', 19, 23, -1],
  opal: ['M-35-4C-25-18-11-21 5-17 19-15 29-6 35 1', 'C25 17-3 23-23 15Q-32 9-35-4Z', 18, 23, 0],
  glow: ['M-35-3C-24-20-6-22 11-16 23-11 31-3 34 2', 'C23 15-6 21-24 13Q-32 7-35-3Z', 18, 22, 0],
};

function drawEye(config, paint, anchor, right) {
  const { ids, ink, skinLine, colors } = paint;
  const { eyes, presentation } = config;
  const x = 256 + (right ? anchor.eyeX : -anchor.eyeX);
  const heavyLash = presentation === 'feminine' || (presentation === 'neutral' && config.age === 'youth');
  const transform = `translate(${x} ${anchor.eyeY}) scale(${right ? -anchor.eyeW : anchor.eyeW} ${anchor.eyeH})`;
  const clip = right ? ids.eyeRight : ids.eyeLeft;
  if (eyes === 'smile') {
    return `<g data-layer="eye" transform="${transform}">` +
      path('M-34 5C-24-17 9-20 31 3 11-11-14-11-26 2l-12 7Z', ink) +
      line('M-24 13q12 7 23 4m-36-12-5-1', skinLine, 1.45, .76) + '</g>';
  }
  const [top, bottom, rx, ry, centerY] = eyeShapes[eyes] || eyeShapes.almond;
  const contour = top + bottom;
  const glow = eyes === 'glow';
  const irisStroke = mix(colors.iris, ink, .65);
  const lightSide = right ? 1 : -1;
  const pupil = eyes === 'slit'
    ? path(`M0 ${centerY - 14}c5 10 6 20 0 32-6-12-5-22 0-32Z`, ink)
    : eyes === 'star'
      ? star(0, centerY + 2, 11.5, mix(colors.iris, '#20152f', .76))
      : eyes === 'opal'
        ? `<ellipse cy="-2" rx="4.4" ry="10.4" fill="${mix(colors.iris, ink, .47)}" stroke="${mix(colors.iris, '#fff7e7', .54)}" stroke-width="1.15"/>` +
          path('M-15 7q15 17 30 0-2 14-15 15-13-2-15-15Z', mix(colors.accent, '#fffbf0', .67), 'none', 1, ' opacity=".58"')
        : `<ellipse cy="${centerY}" rx="${rx * .4}" ry="${ry * .6}" fill="${mix(colors.iris, ink, .82)}"/>`;
  const fibers = Array.from({ length: 12 }, (_, index) => {
    const angle = (.13 + index * .067) * Math.PI;
    const innerX = (Math.cos(angle) * rx * .62).toFixed(1);
    const innerY = (centerY + Math.sin(angle) * ry * .54).toFixed(1);
    const tipX = (Math.cos(angle) * rx * .89).toFixed(1);
    const tipY = (centerY + Math.sin(angle) * ry * .83).toFixed(1);
    return `M${innerX} ${innerY} ${tipX} ${tipY}`;
  }).join(' ');
  return `<g data-layer="eye" transform="${transform}"><defs><clipPath id="${clip}">${path(contour, '#fff')}</clipPath></defs>` +
    path(contour, glow ? mix(colors.iris, ink, .86) : ref(ids.white), mix(skinLine, ink, .36), 1.2) +
    `<g clip-path="${ref(clip)}">` +
      `<ellipse cy="${centerY + 1}" rx="${rx}" ry="${ry}" fill="${ref(eyes === 'opal' ? ids.opal : ids.iris)}" stroke="${irisStroke}" stroke-width="1.4"/>` +
      line(fibers, mix(colors.iris, '#ffecc6', .61), 1.15, .64) +
      (glow ? `<ellipse cy="1" rx="23" ry="24" fill="${ref(ids.glow)}"/>` : pupil) +
      path('M-37 2Q-11-22 35-1L35-8 -35-20Z', irisStroke, 'none', 1, ' opacity=".2"') +
      `<ellipse cx="${lightSide * 7}" cy="${centerY - 9}" rx="${heavyLash ? 6.8 : 5}" ry="5.1" fill="#fffdf8" transform="rotate(${lightSide * 22} ${lightSide * 7} ${centerY - 9})"/>` +
      `<circle cx="${lightSide * -10}" cy="${centerY + 8}" r="2.6" fill="#fffdf8"/>` +
      star(lightSide * -5, centerY + 13, 3.6, '#ffecc6', .77) +
      (eyes === 'star' ? star(0, centerY + 2, 5.5, '#fff3d4', .96) : '') + '</g>' +
    line(top, ink, heavyLash ? 4.25 : 3.2) +
    path(heavyLash ? 'M-33 4Q-31-8-45-12q2 7 7 12l-8-3q5 9 13 7Z' : 'M-33 3q-3-7-9-8 2 5 9 8Z', ink) +
    line('M-26-17q14-13 34-12', skinLine, 1.6, .83) +
    line('M-30 10l-4 3', skinLine, 1.25, .86) + '</g>';
}

const browShapes = {
  soft: 'M-31 4Q-10-10 20-4l9 5Q-4-7-31 6Z',
  straight: 'M-30 0q31-6 58 1l1 4q-30-5-59-2Z',
  angle: 'M-31 6q16-15 29-13l29 7 3 4L-3-2q-11-2-28 11Z',
  stern: 'M-32-4Q-4-8 27 5l3 6Q-6-3-32 0Z',
  thick: 'M-34-1Q-9-15 25 2l5 10Q-4-3-34 5Z',
  elder: 'M-34 7Q-17-15 18-7l12 8-10 2 4 5Q-3-5-29 7l-2-4Z',
};

function drawBrows(config, paint, a) {
  if (config.brows === 'none') return '';
  const color = config.brows === 'elder' ? mix(paint.colors.hair, '#f1e8df', .3) : mix(paint.colors.hair, paint.ink, .58);
  const lift = config.eyes === 'round' || config.eyes === 'star' ? 44 : config.eyes === 'sleepy' ? 32 : 37;
  return [-1, 1].map(side => `<g transform="translate(${256 + side * a.eyeX} ${a.eyeY - lift}) scale(${-side} 1)">` +
    path(browShapes[config.brows], color, paint.ink, config.brows === 'elder' ? .85 : .35) +
    (config.brows === 'elder' ? line('M-28 1q20-9 40-5m-29 3q12-2 27-1', '#faf1e8', .9, .7) : '') +
    '</g>').join('');
}

function drawNose(nose, paint, y) {
  const { colors, shade, skinLine } = paint;
  const glint = mix(colors.skin, '#fff7ed', .75);
  const shape = {
    soft: path('M255-16q-2 11-6 15 4 7 12 5-8-3-6-20Z', shade, 'none', 1, ' opacity=".48"') +
      line('M252 2q4 2 8 0', skinLine, 1.45, .7),
    point: path('M256-24q-1 19-8 26l12 3 4-2q-11-4-8-27Z', shade, 'none', 1, ' opacity=".7"') +
      line('M248 2q4 4 10 3m4-2 3-2', skinLine, 1.45, .82),
    straight: path('M253-26q3 15-7 28 7 7 17 3-9-2-10-9 5-15 0-22Z', shade, 'none', 1, ' opacity=".71"') +
      line('M250-14q-1 9-4 15m1 1q4 5 10 3m4-1 4-3', skinLine, 1.55, .82),
    hook: path('M252-29c4 10-1 19-5 26-5 10 8 12 17 8-8-2-5-7-3-13 2-7-2-16-9-21Z', shade) +
      line('M252-28q5 11-7 29-1 8 12 7m3-3q0-5 6-6', skinLine, 1.9, .9),
    round: path('M246-3q6-9 14-5 8 4 7 10-8 7-18 4-5-2-3-9Z', shade, 'none', 1, ' opacity=".64"') +
      line('M247 4q6 6 17 1m-18-8q2-5 8-6', skinLine, 1.5, .8),
  };
  return `<g data-layer="nose" transform="translate(0 ${y})">${shape[nose]}` +
    line(nose === 'round' ? 'M251-4q3-2 6-1' : 'M255-3l1-3', glint, 1.9, .88) + '</g>';
}

function drawMouth(mouth, paint, y) {
  const { ink, colors } = paint;
  const tint = mix(colors.skin, '#a45467', .63);
  const edge = mix(tint, ink, .38);
  const bright = mix(colors.skin, '#fff3dc', .71);
  const shape = {
    smile: path('M238-3q17 7 34-1-4 7-17 10-11-1-17-9Z', tint, 'none', 1, ' opacity=".25"') +
      line('M238-3q9 6 17 5 8 0 17-6', edge, 1.85),
    neutral: line('M242 0q6-1 12 0m5 0q5-1 10 0', edge, 1.6) + line('M250 6q6 2 12 0', tint, 1.2, .55),
    sad: line('M237 4q14-15 37 0', edge, 2) + line('M244 8q12-5 23-1m-31-7-3 6m43-6 3 6', tint, 1.3, .82),
    pout: path('M239 0q10-6 17-3 7-4 17 3-4 11-17 11-12 0-17-11Z', tint, 'none', 1, ' opacity=".72"') +
      line('M241 1q10 2 15 0 5 2 15-1', edge, 1.5),
    grin: path('M229-6q24 13 54-1-6 23-27 25-19-1-27-24Z', '#5e3549', edge, 2) +
      path('M231-4q23 9 50-1l-5 7q-23 7-42-1Z', '#fff4e3') +
      path('M242 13q15-9 29-1-14 9-29 1Z', tint),
    fang: path('M232-4q19 9 47-3-3 20-25 22-17-2-22-19Z', '#542a3b', edge, 2) +
      path('M235-3l6 12 5-8m20-3 5 10 5-13Z', '#fff2df') +
      path('M245 12q10-6 19-1-9 5-19 1Z', tint),
  };
  return `<g data-layer="mouth" transform="translate(0 ${y})">${shape[mouth]}` +
    line('M252 9q4 1 8-1', bright, 1.5, .63) + '</g>';
}

function faceDetails(config, paint, a) {
  const { ids, colors, ink, shade, skinLine } = paint;
  const marks = config.markings;
  const tint = mix(shade, '#92435e', .34);
  const y = a.eyeY + 36;
  const cheeks = `<g transform="translate(0 ${y})" opacity="${marks === 'blush' ? .96 : config.age === 'youth' ? .46 : .34}">` +
    `<ellipse cx="183" rx="33" ry="17" fill="${ref(ids.cheek)}"/><ellipse cx="329" rx="33" ry="17" fill="${ref(ids.cheek)}"/>` +
    line('M179-2l-2 5m9-7-2 5m9-7-2 5m128-2-2 5m9-4-2 6m9-4-2 6', tint, 1.35, marks === 'blush' ? .66 : .22) + '</g>';
  const freckles = [[174, 0], [181, 5], [189, 0], [197, 4], [204, 0], [308, 1], [315, 4], [323, -1], [332, 4], [338, 1]];
  const art = {
    freckles: freckles.map(([x, offset], index) => `<circle cx="${x}" cy="${y + offset}" r="${index % 3 === 0 ? 1.75 : 1.2}" fill="${tint}" opacity=".83"/>`).join(''),
    fox: `<g transform="translate(0 ${y - 281})">` +
      path('M158 274q22 4 49 0-17 12-41 8Zm11 15q16 2 31-3-10 10-26 10Zm185-15q-22 4-49 0 17 12 41 8Zm-11 15q-16 2-31-3 10 10 26 10Z', mix(colors.accent, '#a33357', .47)) + '</g>',
    scar: line('M318 204q-7 18-11 32m-8 25-9 13', mix(colors.skin, '#9b465e', .62), 2.5) +
      line('m312 223 8 2m-25 41 7 4', mix(colors.skin, '#ffe9d2', .66), 1.3),
    rune: jewel(256, a.eyeY - 57, .63, colors.accent, paint.goldLight, ink) +
      star(256, a.eyeY - 75, 4.4, colors.accent) + star(256, a.eyeY - 43, 3.4, colors.accent),
  };
  const ageLines = config.age === 'elder'
    ? line('M223 187q30-9 62-2m-51 6q23-4 42-1m-107 69-11 4m14 2-11 6m181-12 11 4m-14 2 11 6M192 279q18 0 29-6m70 0q11 6 29 6m-91 11q-13 12-13 25m67-25q13 12 13 25m-55 22q14 6 29 0', skinLine, 1.45, .75)
    : config.age === 'adult' ? line('M178 271q10 3 17 1m121 0q8 2 17-2', skinLine, 1.2, .55) : '';
  return cheeks + (art[marks] || '') + ageLines;
}

export function humanFace(config, paint, a) {
  const { ids, ink, shade, colors } = paint;
  const silhouette = heads[config.face];
  return `<g data-layer="face"><defs><clipPath id="${ids.face}">${path(silhouette, '#fff')}</clipPath></defs>` +
    path(silhouette, ref(ids.skin), ink, 2.65) +
    `<g clip-path="${ref(ids.face)}">` +
      path('M137 221c12-85 56-116 119-116 56 0 98 31 119 111-16-17-39-35-68-42-45-11-94-17-129 11-18 14-25 24-41 36Z', shade, 'none', 1, ' opacity=".21"') +
      path('M149 235c9 52 50 89 95 111 12 5 21 6 34 2-5 15-21 29-38 20-67-28-96-75-91-133Zm214-38c-1 76-31 127-88 159 27-9 66-32 84-61 9-23 10-59 4-98Z', shade, 'none', 1, ' opacity=".44"') +
      line('M176 285q19 36 51 47', mix(colors.skin, '#fff5e8', .67), 2.7, .64) +
      faceDetails(config, paint, a) + '</g>' +
    drawBrows(config, paint, a) + drawEye(config, paint, a, false) + drawEye(config, paint, a, true) +
    drawNose(config.nose, paint, a.noseY) + drawMouth(config.mouth, paint, a.mouthY) + '</g>';
}

export function skullFace(config, paint) {
  const { ids, ink, colors, shade } = paint;
  const silhouette = 'M256 88c-62 0-105 40-109 103-2 39 1 64 18 83 9 11 15 18 15 28l6 30q25 37 70 39 45-2 70-39l6-30c0-10 6-17 15-28 17-19 20-44 18-83-4-63-47-103-109-103Z';
  const socket = side => `<g transform="translate(${256 + side * 53} 226) scale(${-side} 1)">` +
    path('M-39-5c3-20 23-33 44-32 15 1 30 9 34 22 4 15-7 36-20 44-14 8-35 7-48-2C-39 20-43 9-39-5Z', mix('#281e32', colors.iris, .09), '#706171', 2.3) +
    path('M-33-1q19-25 46-26 15-1 25 7-11-16-29-17-29 1-39 15Z', '#ab9292', 'none', 1, ' opacity=".34"') +
    (config.eyes === 'glow'
      ? `<ellipse rx="33" ry="29" fill="${ref(ids.glow)}"/>` + path('M0-16c9 11 8 21 0 32-7-8-9-19 0-32Z', colors.iris) + star(0, 0, 10, '#fffff0')
      : line('M-22 18q18 11 33 3', shade, 1.5, .45)) +
    line('M-33 27q23 16 50 8', mix(colors.skin, '#fff8e6', .65), 2.3, .8) + '</g>';
  const row = lower => Array.from({ length: 8 }, (_, index) => {
    const x = 207 + index * 12.25;
    const y = (lower ? 331 : 307) + Math.abs(index - 3.5) * -.9;
    return `<g transform="translate(${x} ${y})">` +
      path(lower ? 'M1 0q5-4 10 0l-1 12q-4 2-8-1Z' : 'M1 0q5 2 10 0l-.4 13q-4 5-9.6 0Z', ref(ids.skin), '#7f6a70', 1.05) +
      line(lower ? 'M4 4v5' : 'M4 3v6', '#fff6df', 1.3, .7) + '</g>';
  }).join('');
  return `<g data-layer="skull">` + path(silhouette, ref(ids.skin), ink, 3) +
    path('M161 187c13-62 45-81 95-87 49 5 82 26 95 87-23-56-57-66-95-66-43 0-77 17-95 66Z', '#fff9ea', 'none', 1, ' opacity=".36"') +
    path('M151 240q14 25 47 38l-6 20q16 46 64 59 47-13 64-59l-6-20q33-13 47-38-2 23-23 44l-12 48q-34 41-70 39-36 2-70-39l-12-48q-21-21-23-44Z', shade, 'none', 1, ' opacity=".81"') +
    line('M167 186q29-20 53-9m125 9q-29-20-53-9M179 282q13-12 34-5m120 5q-13-12-34-5', '#827078', 2.1, .82) +
    socket(-1) + socket(1) +
    `<g data-layer="bone-nose">${path('M253 253q-8 12-14 29-2 8 9 8l8-6 8 6q11 0 9-8-7-18-14-29-3-5-6 0Z', '#3d3042', '#827078', 1.7)}</g>` +
    path('M201 306q30-13 55-5 24-8 55 5l-4 28q-23 20-51 22-31-4-51-22Z', '#443544', '#866d70', 1.9) +
    `<g data-layer="bone-teeth">${row(false)}${row(true)}</g>` +
    line('M200 300q8-6 17-6m95 6q-8-6-17-6m-56 66q18 7 34 0M179 163l7-13-2-10 11-14m131 119 11 5 4 11', '#8b7580', 1.6, .81) +
    (config.markings === 'rune' ? jewel(256, 153, 1.03, colors.iris, paint.goldLight, ink) +
      line('M233 153h10m26 0h10m-27-21 4-7 4 7m-7 40 3 6 3-6', paint.gold, 1.45) :
      config.markings === 'scar' ? line('m288 130 12 24-6 12 15 17', '#78606c', 2) : '') + '</g>';
}
