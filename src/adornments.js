import { jewel, line, mix, path, ref, star } from './paint.js';

export function showTuckedEar(config) {
  return config.hair === 'cascade' && config.ears === 'human' && !['hood', 'helmet'].includes(config.headwear);
}

export function renderEar(config, paint, a, side) {
  const { ears } = config;
  if (ears === 'none') return '';
  const { ids, ink, skinLine, shade, hairLight, hairShade, colors } = paint;
  if (ears === 'fox') {
    return `<g data-layer="ear" transform="translate(${256 + side * 110} 145) scale(${-side} 1)">` +
      path('M-5 30c-32-17-58-62-54-113 31 8 66 36 84 76 7 15-11 34-30 37Z', ref(ids.hair), ink, 2.7) +
      path('M-42-57c25 12 49 38 54 65-11 8-25 5-33-7-13-17-21-40-21-58Z', mix(colors.hair, '#d27789', .54), hairShade, 1.5) +
      path('M-36-42q14 15 18 34l2-16 13 26 7-8 7 22-10 12-18-9q-16-23-19-61Z', mix(hairLight, '#fcf2eb', .65)) +
      line('M-54-71q2 49 31 78m-15-61q27 18 42 46', hairLight, 1.5, .78) + '</g>';
  }
  const isPointed = ears === 'point' || ears === 'long';
  const tucked = side === 1 && showTuckedEar(config);
  const scale = ears === 'long' ? 1 : .72;
  const shell = isPointed
    ? 'M13-14C-15-19-38-45-93-68c10 13 18 36 35 57 11 16 37 28 58 30l13-7Z'
    : tucked
      ? 'M8-9c-8-14-23-14-26-2-4 13 2 29 11 34 4 3 9-1 13-3Z'
      : 'M9-10C-3-31-22-29-28-14c-6 16 4 34 18 42 8 5 14 1 21-4Z';
  const inside = isPointed
    ? 'M0-4C-26-14-52-41-81-55c18 35 39 58 66 62Z'
    : tucked
      ? 'M1-8q-12-10-14 3-2 12 8 20-5-8-2-12 3-5 8-5Z'
      : 'M2-6q-21-24-23-5c-4 14 7 28 16 32-4-7-7-11-5-17 3-6 8-7 12-5Z';
  const folds = isPointed ? 'M-76-48q38 31 63 34l13 8m-25 4q7 8 18 12'
    : tucked ? 'M-13-7q4-7 10-3m-7 19q-1-6 5-8' : 'M-20-13q5-7 13 0m-6 19q0-7 6-9m-11 13q5 9 11 11';
  const edgeLight = isPointed ? 'M-72-50q23 14 34 26' : tucked ? 'M-15 0q0 9 5 14' : 'M-21-2q0 9 6 16';
  return `<g data-layer="ear" transform="translate(${side === -1 ? a.earX : 512 - a.earX} ${a.earY}) scale(${-side * (isPointed ? scale : 1)} ${isPointed ? scale : 1})">` +
    path(shell, ref(ids.skin), ink, 2.45) +
    path(inside, shade, 'none', 1, ' opacity=".8"') +
    line(folds, skinLine, 1.6, .79) +
    line(edgeLight, mix(colors.skin, '#fff6e0', .72), 1.65, .85) + '</g>';
}

export function renderEarring(config, paint, a, side) {
  const { earrings, ears } = config;
  if (earrings === 'none' || ears === 'none') return '';
  const { ids, ink, colors, gold, goldLight } = paint;
  const metal = ref(ids.metal);
  const tucked = side === 1 && showTuckedEar(config);
  const earOffset = { long: 38, point: 25, human: tucked ? 8 : 13 };
  const x = ears === 'fox' ? 256 + side * 128 : 256 + side * (256 - a.earX + earOffset[ears]);
  const y = ears === 'fox' ? 109 : a.earY + (ears === 'human' ? tucked ? 18 : 21 : -3);
  const art = {
    stud: () => jewel(0, 0, .58, colors.iris, metal, ink),
    hoop: () => `<ellipse cy="13" rx="8.5" ry="12.5" fill="none" stroke="${ink}" stroke-width="4.7"/>` +
      `<ellipse cy="13" rx="8.5" ry="12.5" fill="none" stroke="${metal}" stroke-width="3.2"/>` +
      jewel(0, 24, .33, colors.iris, metal, ink),
    leaf: () => line('M0 1v10', gold, 2) +
      path('M0 7q13 12 4 32-15-4-12-17 1-7 8-15Z', metal, ink, 1.35) +
      line('M0 10q-3 15 3 25m-1-17 4 6m-4 5-5-6', goldLight, 1.2) +
      jewel(0, 0, .33, colors.iris, metal, ink),
    chain: () => line('M0 1q8 9 0 17t-4 15m4-32q-5 9-1 17t5 11', gold, 1.75) +
      line('M0 2q7 9 0 16m-2 2-3 15m5-14 5 8', goldLight, .8) +
      jewel(0, 0, .42, colors.iris, metal, ink) + jewel(-4, 36, .39, colors.iris, metal, ink) +
      star(4, 33, 4, goldLight),
    stardrop: () => jewel(0, 0, .5, colors.iris, metal, ink) +
      line('M0 5v11m-3-5h6', gold, 1.6) + jewel(0, 22, .47, colors.iris, metal, ink) +
      line('M0 27v5', gold, 1.6) +
      path('M0 30l3 5 6 3-6 3-3 7-3-7-6-3 6-3Z', metal, ink, 1.2) +
      star(0, 38, 4.5, '#fff3d6'),
  };
  return `<g data-layer="earring" transform="translate(${x} ${y}) scale(${-side} 1)">${art[earrings]()}</g>`;
}

export function renderBeard(config, paint, a) {
  const { beard } = config;
  if (beard === 'none') return '';
  const { ids, ink, hairLight, hairLine, hairShade, skinLine } = paint;
  if (beard === 'stubble') {
    const d = 'M179 294q20 33 52 44 14 4 25 4 11 0 25-4 32-11 52-44-10 38-39 57-27 19-38 17-13 1-38-17-29-19-39-57Z';
    return `<g data-layer="beard" clip-path="${ref(ids.face)}">` +
      path(d, hairShade, 'none', 1, ' opacity=".15"') +
      line('M194 321l2 4m10 4 2 4m10 4 1 4m12 1 1 4m14 0v4m16-4v4m16-8-1 4m12-9-1 4m13-12-2 4m14-12-2 4', hairLine, 1.1, .72) + '</g>';
  }
  const y = a.mouthY - 9;
  const moustache = `<g transform="translate(0 ${y})">` +
    path('M256 0q-10-9-21-3-12 7-23 9-9 2-16-4 4 15 16 16 20 2 44-14 24 16 44 14 12-1 16-16-7 6-16 4-11-2-23-9-11-6-21 3Z', ref(ids.hair), ink, 1.9) +
    line('M203 9q11 7 26-1 9-6 16-6m64 7q-11 7-26-1-9-6-16-6', hairLight, 1.2, .83) +
    line('M217 14q14-2 26-8m52 8q-14-2-26-8', hairLine, 1.08, .79) + '</g>';
  if (beard === 'moustache') return '<g data-layer="beard">' + moustache + '</g>';
  const shapes = {
    goatee: ['M229 335q9 7 19 5l8-6 8 6q10 2 19-5c1 41-15 49-27 64-12-15-28-23-27-64Z', 'M244 347q-3 23 9 36m15-37q2 17-6 33'],
    full: ['M158 248q9 46 32 67 23 24 46 24l20-5 20 5q23 0 46-24 23-21 32-67-1 42-9 74-4 31-23 56-22 29-66 43-44-14-66-43-19-25-23-56-8-32-9-74Z', 'M175 295q8 42 43 67 21 15 29 38m90-105q-8 42-43 67-21 15-29 38m-50-61q16 34 41 55m41-55q-16 34-41 55'],
    sage: ['M155 246q8 54 42 80 16 14 42 15l17-5 17 5q26-1 42-15 34-26 42-80-1 81-45 116-8 6-16 10 2 35-8 64-9 37-36 62-24-26-30-51-11-32-10-75-12-5-20-13-38-35-39-113Z', 'M170 294q21 51 55 60m117-60q-21 51-55 60m-52 0q-4 84 19 131m20-132q9 72-16 117m-14-115q0 60 10 81m34-70q-3 69-17 90'],
  };
  const [body, locks] = shapes[beard];
  return '<g data-layer="beard">' + path(body, ref(ids.hair), ink, 2.3) +
    line(locks, hairLine, 1.45, .75) + line(locks, hairLight, .77, .46) +
    (beard === 'goatee' ? line('M248 332q8-5 16 0', skinLine, 1.25) : moustache) + '</g>';
}

const hoodOpen = 'M256 71c-63 6-109 74-108 158-2 63 23 115 60 143l-42 22c-48-33-67-120-47-188C143 117 190 56 256 46c66 10 113 71 137 160 20 68 1 155-47 188l-42-22c37-28 62-80 60-143 1-84-45-152-108-158Z';
const wideHat = 'M63 171c-3-20 45-40 115-47 53-6 116-9 180-5 60 4 106 12 118 25 12 14-18 25-67 32-54 7-104 10-161 8-72-3-138 9-185-13Z';

export function renderBackHat(config, paint) {
  const { headwear } = config;
  const { ids, ink, clothShade, clothLight } = paint;
  if (headwear === 'hood') {
    return '<g data-layer="hat-back">' +
      path('M256 43c-75 10-127 75-150 171-18 77-21 151-50 240 65 7 326 7 400 0-29-89-32-163-50-240C383 118 331 53 256 43Z', clothShade, ink, 2.85) +
      line('M120 275q-6 57-36 154m308-154q6 57 36 154', clothLight, 2, .69) + '</g>';
  }
  if (headwear === 'witch' || headwear === 'wizard') {
    return '<g data-layer="hat-back">' + path(wideHat, ref(ids.cloth), ink, 2.85) + '</g>';
  }
  return '';
}

export function renderHat(config, paint) {
  const { headwear } = config;
  if (headwear === 'none') return '';
  const { ids, ink, colors, clothShade, clothLight, gold, goldLight } = paint;
  const metal = ref(ids.metal);
  const fabric = ref(ids.cloth);
  const trim = ref(ids.trim);
  const piece = {
    hood: () =>
      path(hoodOpen, fabric, ink, 2.7) +
      line('M148 386q-65-94-14-219 50-106 122-112 72 6 122 112 51 125-14 219', clothLight, 2.1, .68) +
      line('M207 367q-49-38-56-120C145 139 210 79 256 74c46 5 111 65 105 173q-7 82-56 120', goldLight, 2.35, .81) +
      line('M142 190q21-57 49-79m179 79q-21-57-49-79', clothShade, 2) +
      jewel(256, 74, .59, colors.iris, metal, ink),
    witch: () =>
      path('M131 151q51-38 79-89 19-34 70-47 25-7 57-3-29 18-36 38-9 26 15 59l44 38q-90 25-229 4Z', fabric, ink, 2.85) +
      path('M248 54q32-28 81-37-23 16-29 35-14-8-52 2Zm50 15q4 42 35 68l-45 5q-15-27 10-73Z', clothShade, 'none', 1, ' opacity=".69"') +
      line('M181 127q49-38 65-65 22-34 73-47M284 89q16-12 25-11m-71-19 23-16', clothLight, 2.1, .88) +
      path('M171 128q69 13 162-10l14 16q-88 31-202 15Z', clothShade, ink, 1.8) +
      line('M169 133q78 15 168-8', goldLight, 1.8, .9) +
      path('M63 171c-3-14 36-22 80-26 104 37 213-12 333-1-21 32-122 43-231 38-68-3-135 11-182-11Z', fabric, ink, 2.6) +
      line('M81 172q51 12 113 4c60-7 117 2 171-5q65-7 92-20', clothLight, 2.2, .92) +
      jewel(259, 139, 1.2, colors.iris, metal, ink) + star(220, 151, 6, goldLight) + star(300, 133, 6, goldLight),
    wizard: () =>
      path('M113 154q55-30 96-72 33-35 52-58 24-26 55-14-30 17-27 40 4 11 26 38 31 37 57 56-99 38-259 10Z', fabric, ink, 2.95) +
      path('M168 127q51-28 85-82l3 28q-13 24-45 44Z', clothShade, 'none', 1, ' opacity=".74"') +
      line('M172 129q28-17 48-42m46-50q18-16 38-24m-35 43 16-4m-14 10 13-3', clothLight, 2.1, .8) +
      path('M142 136q104 17 192-16l16 20q-108 36-218 14Z', clothShade, ink, 2) +
      line('M197 145l15-9m-12 12 18-10m88-3 12-6m-6 9 13-8', goldLight, 1.6, .75) +
      path('M63 171q27-24 95-25 62 24 137 6 98-34 181-8-17 26-97 35-61 8-124 1-113 17-192-9Z', fabric, ink, 2.85) +
      line('M84 170q81 12 170 1 125 10 203-22', clothLight, 2.15, .78) + jewel(228, 149, .86, colors.iris, metal, ink),
    helmet: () =>
      path('M136 221C108 140 163 53 256 49c93 4 148 91 120 172l-18 45-14-17 4-44-14-31-38-26-40 29-40-29-38 26-14 31 4 44-14 17Z', fabric, ink, 3.05) +
      path('M138 169q17-84 100-106-25 19-38 58l-35 33-14 24Zm236 0q-17-84-100-106 25 19 38 58l35 33 14 24Z', trim, ink, 1.7) +
      path('M243 60q13-13 26 0l10 72-23 35-23-35Z', trim, ink, 1.8) +
      path('M143 180q28-36 72-55l41 26 41-26q43 19 72 55l-11 23q-16-29-62-51l-40 26-40-26q-45 22-62 51Z', fabric, ink, 2.35) +
      line('M153 185q22-27 62-48l41 27 41-27q40 21 62 48m-200 29-4 34m198-34 4 34', goldLight, 2.1, .9) +
      jewel(256, 127, 1.18, colors.iris, metal, ink),
    horns: () => [-1, 1].map(side => `<g transform="translate(${256 + side * 93} 131) scale(${-side} 1)">` +
      path('M6 31c-22 9-40-5-47-26-7-20 3-39-11-75 29 9 42 28 44 46C-6-8 2 2 16 7Z', trim, ink, 2.65) +
      path('M-48-65q19 25 11 50c-2 20 11 42 38 44-23 6-48-12-45-40 5-20 1-38-4-54Z', clothShade, 'none', 1, ' opacity=".43"') +
      line('M-43-40q11 1 17-2m-18 13q13 0 21-3m-24 15q14 1 24-5m-19 17q16-2 22-8m-17 20q13-2 20-8m-10 19q11-2 17-8', gold, 1.3, .94) +
      line('M-44-58q22 18 25 39 4 22 22 34', '#fff1d6', 1.65, .84) +
      jewel(7, 23, .61, colors.iris, metal, ink) + '</g>').join(''),
    moon: () =>
      path('M353 113c-15-19-43-3-37 16 5 19 27 22 40 4-19 8-32-5-27-17 5-8 15-9 24-3Z', metal, ink, 1.8) +
      line('M323 127q-2-9 8-15', '#fff9de', 1.35) +
      jewel(349, 132, .41, colors.iris, metal, ink) + star(360, 114, 8.3, goldLight) + star(368, 131, 3.5, goldLight),
    plume: () =>
      path('M347 143c-16-31-6-64 36-103-5 22 0 31-10 45l9-5c-6 25-20 45-35 63Z', trim, ink, 1.8) +
      path('M350 140c20-28 47-37 78-32-9 19-22 31-39 36l9 3c-21 10-34 8-48-7Z', trim, ink, 1.8) +
      path('M353 135q-5-30 23-81-10 32-9 44-8 13-14 37Zm13 7q23-23 53-31-15 18-53 31Z', mix(colors.accent, '#f8f3e8', .53)) +
      line('M339 156q19-51 41-102m-8 64q16-12 43-10m-60 35q25-17 60-27', gold, 1.35, .83) +
      path('M348 146q-11-19-25-18-13 7 5 24-18 13-19 25l21-5 12-20 11 32 14-13-13-20q21-1 26-15-15-13-32 10Z', fabric, ink, 1.65) +
      jewel(347, 148, .82, colors.iris, metal, ink) + star(387, 104, 5, goldLight, .94),
    bow: () =>
      path('M158 127c-23-2-49-25-43-45 24-13 46 3 57 27 14-23 40-30 51-19 0 20-18 41-43 42l11 22-14 29-11-34-18 20-12-11Z', metal, ink, 2.1) +
      path('M125 87q23 8 42 30-31-13-48-14m60 13q23-18 40-21-6 13-33 27', gold, 'none', 1, ' opacity=".65"') +
      line('M125 91q22 9 36 26m25 1q12-13 30-17m-59 31-13 25m32-21 5 25', goldLight, 1.45) +
      jewel(171, 123, .79, colors.iris, metal, ink),
    pin: () =>
      line('M216 80l153-46m-132 40 126-35', ink, 3.6) +
      line('M216 80l153-46m-132 40 126-35', goldLight, 2.05) +
      jewel(368, 36, .87, colors.iris, metal, ink) +
      line('M366 44q8 13 3 25m1-23q14 12 13 28', gold, 1.55) + jewel(369, 72, .42, colors.iris, metal, ink) +
      star(383, 76, 5.5, goldLight),
    circlet: () =>
      line('M153 158q51-37 82-24l21 10 21-10q30-13 82 24M175 146q38 13 64 4m98-4q-38 13-64 4', ink, 4.8) +
      line('M153 158q51-37 82-24l21 10 21-10q30-13 82 24M175 146q38 13 64 4m98-4q-38 13-64 4', goldLight, 2.5) +
      jewel(256, 148, 1.07, colors.iris, metal, ink) + jewel(207, 144, .42, colors.iris, metal, ink) +
      jewel(305, 144, .42, colors.iris, metal, ink) + star(256, 168, 5.5, goldLight),
    beret: () =>
      '<g transform="rotate(18 339 84)">' +
      path('M251 87c-6-20 14-44 38-51 30-9 81-4 107 12 21 13 27 32 21 45-6 14-32 20-61 21l-86-6q-15-5-19-21Z', fabric, ink, 2.8) +
      path('M251 85q32 13 79 14 56 2 87-14c2 14-13 24-32 31-43 14-112 2-130-13q-5-5-4-18Z', trim, ink, 2.05) +
      line('M263 78c10-22 40-34 79-32 28 1 50 9 61 24m-146 31q59 26 145 6', goldLight, 1.95, .93) +
      line('M271 80q62 17 130-5', clothLight, 1.4, .87).replace('/>', ' stroke-dasharray="4 5"/>') +
      path('M360 105q-8-20-23-11-4 13 10 23l-10 19 11 20 12-28 15 12 19-8-25-15q17-18 9-25-15-3-18 13Z', trim, ink, 1.4) +
      line('M345 101q5 10 11 13m10-3 9-12m-19 25-7 18m17-20 14 8', gold, 1.25, .87) +
      jewel(361, 115, .88, colors.iris, metal, ink) + jewel(311, 70, 1.18, colors.iris, metal, ink) +
      star(311, 70, 6, '#fff9e9') + star(339, 56, 5, goldLight) +
      line('M375 139q7 15 4 24', gold, 1.5) + jewel(379, 166, .45, colors.iris, metal, ink) + '</g>',
  };
  return '<g data-layer="hat">' + piece[headwear]() + '</g>';
}
