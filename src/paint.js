export const ref = id => `url(#${id})`;

export function mix(from, to, amount) {
  const a = Number.parseInt(from.slice(1), 16);
  const b = Number.parseInt(to.slice(1), 16);
  return '#' + [16, 8, 0].map(shift => {
    const start = (a >> shift) & 255;
    const end = (b >> shift) & 255;
    return Math.round(start + (end - start) * amount).toString(16).padStart(2, '0');
  }).join('');
}

export function path(d, fill, stroke = 'none', width = 1, extra = '') {
  return d ? `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${extra}/>` : '';
}

export function line(d, stroke, width = 1, opacity = 1) {
  return path(d, 'none', stroke, width, opacity === 1 ? '' : ` opacity="${opacity}"`);
}

export function linear(id, stops, direction = 'x1="0%" y1="0%" x2="66%" y2="100%"') {
  const body = stops.map(([offset, color, opacity]) =>
    `<stop offset="${offset}" stop-color="${color}"${opacity === undefined ? '' : ` stop-opacity="${opacity}"`}/>`,
  ).join('');
  return `<linearGradient id="${id}" ${direction}>${body}</linearGradient>`;
}

export function radial(id, stops) {
  const body = stops.map(([offset, color, opacity]) =>
    `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity ?? 1}"/>`,
  ).join('');
  return `<radialGradient id="${id}">${body}</radialGradient>`;
}

export function star(x, y, size, color, opacity = 1) {
  return path(`M0 ${-size}Q1 ${-size * .17} ${size * .7} 0 1 ${size * .17} 0 ${size} -1 ${size * .17} ${-size * .7} 0 -1 ${-size * .17} 0 ${-size}Z`,
    color, 'none', 1, ` transform="translate(${x} ${y})" opacity="${opacity}"`);
}

export function jewel(x, y, size, stone, metal, ink) {
  return `<g transform="translate(${x} ${y}) scale(${size})">` +
    path('M0-12 9-7 12 0 6 8 0 12-6 8-12 0-9-7Z', metal, ink, 1) +
    path('M0-8 8 0 0 8-8 0Z', stone, ink, .85) +
    path('M0-8 8 0 0 2-4-2Z', mix(stone, '#ffffff', .55)) +
    path('M0 2 8 0 0 8-8 0Z', mix(stone, ink, .36)) +
    path('M0-8 3-1 0 2-4-2Z', '#fff7e9', 'none', 1, ' opacity=".8"') + '</g>';
}

export function portraitPaint({ colors, background, rig }, prefix) {
  const ids = Object.fromEntries(['skin', 'neck', 'hair', 'backHair', 'sheen', 'iris', 'opal', 'white', 'glow', 'cheek', 'cloth',
    'trim', 'satin', 'metal', 'background', 'face', 'eyeLeft', 'eyeRight'].map(name => [name, `${prefix}-${name}`]));
  const { skin, hair, iris, cloth, accent } = colors;
  const ink = rig === 'skull' ? '#3d3546' : mix('#252034', hair, .17);
  const shade = mix(skin, rig === 'skull' ? '#70637d' : '#a75d70', .34);
  const skinLine = mix(skin, ink, .51);
  const hairShade = mix(hair, '#211b35', .52);
  const hairLine = mix(ink, hair, .35);
  const hairLight = mix(hair, '#edf0ff', .47);
  const clothShade = mix(cloth, '#222239', .52);
  const clothLight = mix(cloth, '#f4eefc', .48);
  const gold = mix(accent, '#493547', .4);
  const goldLight = mix(accent, '#fff4d8', .54);
  const sclera = mix(rig === 'demon' ? '#fff0d5' : '#fffaf7', hair, .1);
  const defs =
    linear(ids.skin, [['0%', mix(skin, '#fff4e8', .56)], ['63%', mix(skin, '#fff1ed', .19)], ['100%', shade]], 'x1="26%" y1="0%" x2="88%" y2="120%"') +
    linear(ids.neck, [['0%', mix(skin, ink, .42)], ['57%', shade], ['100%', skin]], 'x2="15%" y2="100%"') +
    linear(ids.hair, [['0%', hairLight], ['31%', hair], ['68%', mix(hair, '#393050', .18)], ['100%', hairShade]]) +
    linear(ids.backHair, [['0%', hair], ['52%', hairShade], ['100%', mix(hair, '#282342', .69)]]) +
    linear(ids.sheen, [['0%', hairLight, .15], ['47%', hairLight, .86], ['100%', hairLight, .06]]) +
    linear(ids.iris, [['0%', mix(iris, '#1f142e', .77)], ['47%', mix(iris, '#271d3f', .3)], ['76%', iris], ['100%', mix(iris, '#fff9cf', .62)]], 'x2="4%" y2="100%"') +
    linear(ids.opal, [['0%', mix(iris, '#22204a', .67)], ['45%', iris], ['72%', mix(iris, accent, .45)], ['100%', mix(accent, '#fff8f1', .7)]], 'x2="9%" y2="100%"') +
    linear(ids.white, [['0%', mix(sclera, '#685a84', .44)], ['57%', sclera], ['100%', '#fff9f1']], 'x2="0%" y2="100%"') +
    linear(ids.cloth, [['0%', clothLight], ['44%', cloth], ['100%', clothShade]]) +
    linear(ids.trim, [['0%', '#fff9f3'], ['42%', mix('#e8e0dc', cloth, .21)], ['100%', mix('#ded6e7', cloth, .6)]]) +
    linear(ids.satin, [['0%', '#fff9f3'], ['55%', mix('#f7f2f9', cloth, .12)], ['100%', mix('#e9e5f4', cloth, .34)]]) +
    linear(ids.metal, [['0%', '#fff9e5'], ['30%', goldLight], ['51%', gold], ['69%', accent], ['100%', gold]]) +
    radial(ids.glow, [['0%', '#ffffee'], ['23%', mix(iris, '#ffffff', .29), .88], ['66%', iris, .25], ['100%', iris, 0]]) +
    radial(ids.cheek, [['0%', mix(skin, '#e66c84', .69), .63], ['65%', mix(skin, '#e66c84', .69), .32], ['100%', skin, 0]]) +
    linear(ids.background, [['0%', mix(background.color, '#e5d2fd', .2)], ['55%', background.color], ['100%', mix(background.color, '#1d1f35', .25)]]);
  return { colors, ids, ink, shade, skinLine, hairShade, hairLine, hairLight, clothShade, clothLight, gold, goldLight, defs };
}

export function backdrop(paint) {
  const { ids, colors } = paint;
  const specks = [[92, 162, 6], [410, 134, 8], [114, 331, 5], [422, 315, 5], [71, 256, 3], [444, 217, 3]];
  return path('M0 0h512v512H0Z', ref(ids.background)) +
    '<circle cx="256" cy="246" r="172" fill="#fff8ec" opacity=".055"/>' +
    `<g fill="none" stroke="${colors.accent}"><circle cx="256" cy="246" r="184" opacity=".41"/><circle cx="256" cy="246" r="194" opacity=".2" stroke-dasharray="1 6"/></g>` +
    specks.map(([x, y, size]) => star(x, y, size, colors.accent, .68)).join('');
}
