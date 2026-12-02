import { jewel, line, mix, path, ref, star } from './paint.js';

const body = 'M36 512c10-54 29-79 75-95l68-23q25-9 47-31l30 22 30-22q22 22 47 31l68 23c46 16 65 41 75 95Z';

export function renderNeck(config, paint, anchors) {
  const { ink, ids, colors, skinLine } = paint;
  const n = anchors.neck;
  if (config.rig === 'skull') {
    return '<g data-layer="neck">' +
      path('M225 312h62l-1 45 12 32-42 21-42-21 12-32Z', '#403347', ink, 2.5) +
      path('M241 348q16 7 30 0l1 11q-16 14-32 0Zm-2 17q17 8 34 0l3 9q-16 17-39 0Z', ref(ids.skin), skinLine, 1.6) + '</g>';
  }
  return '<g data-layer="neck">' +
    path(`M${256 - n} 294h${2 * n}v37c0 27 9 43 27 57l-56 43-56-43c18-14 27-30 27-57Z`, ref(ids.neck), ink, 2.4) +
    path(`M${256 - n + 2} 323c9 28 38 43 55 44l-25 23q-22-7-37-14 12-17 7-53Z`, mix(colors.skin, '#754359', .42), 'none', 1, ' opacity=".56"') +
    line('M227 380q7 12 24 16m35-16q-7 12-24 16', mix(colors.skin, '#fff5e8', .66), 1.7, .73) + '</g>';
}

export function renderBody(paint) {
  const { ids, ink, clothShade, clothLight } = paint;
  return '<g data-layer="shoulders">' +
    path(body, ref(ids.cloth), ink, 3) +
    path('M46 511c19-68 60-81 106-92l-5 10c-46 17-56 38-60 83Zm420 0c-19-68-60-81-106-92l5 10c46 17 56 38 60 83Z', clothShade, 'none', 1, ' opacity=".47"') +
    line('M49 510c12-43 33-65 60-77m354 77c-12-43-33-65-60-77', clothLight, 2, .65) +
    line('M104 512q-1-39 17-65m14 43q5-21 12-29m261 51q1-39-17-65m-14 43q-5-21-12-29', clothShade, 2, .72) +
    '</g>';
}

const floral = 'M0 58C9 35 22 25 45 18M8 41Q1 28 6 19q13 3 12 13m2-7q2-14 9-19 8 8 3 16m-5 9q16-6 22 2-7 9-28 8m-6 4q13-4 23 6-8 6-24 1M39 21q9-7 11-17 9 10 3 19';
const knot = 'M0-9l8 4v10L0 9l-8-4V-5Zm-12 9 12-13L12 0 0 13Z';

function embroidery(x, y, flip, color, opacity = .72) {
  return `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)">` +
    line(floral, color, 1.45, opacity) + star(1, 13, 5, color, opacity) + star(40, 49, 4, color, opacity) +
    '<circle cx="25" cy="48" r="1.75" fill="' + color + '" opacity="' + opacity + '"/></g>';
}

export function renderCollar(config, paint) {
  const { ink, ids, colors, clothShade, clothLight, gold, goldLight } = paint;
  const { accent, iris, cloth } = colors;
  const fabric = ref(ids.cloth);
  const trim = ref(ids.trim);
  const metal = ref(ids.metal);
  const coolMetal = mix(clothLight, '#e5e6fc', .7);
  const toned = mix(accent, clothShade, .53);
  const outer = 2.35;
  const styles = {
    forest: () =>
      path('M224 362q4 17 32 25 29-8 32-25l11 11 10 23-53 42-53-42 10-23Z', fabric, ink, outer) +
      path('M225 369q9 16 31 22 23-6 31-22l6 7-10 22-27 22-27-22-10-22Z', clothShade, ink, 1.3) +
      path('M209 389q11 17 47 38 36-21 47-38l25 9-53 61-19-17-19 17-53-61Z', fabric, ink, outer) +
      line('M196 401l42 45 18-14 18 14 42-45m-101-23q9 22 41 40 32-18 41-40', goldLight, 2.1, .9) +
      embroidery(128, 432, false, toned) + embroidery(384, 432, true, toned) +
      jewel(256, 430, 1.18, iris, metal, ink) + line('M256 444v68m5-64v48', clothShade, 1.8, .87),
    starcoat: () =>
      path('M216 362q12 6 25 16l15 27 15-27q13-10 25-16l6 27-9 22-37 26-37-26-9-22Z', ref(ids.satin), ink, outer) +
      line('M219 369q24 10 33 35m41-35q-24 10-33 35m-38-28q3 13 12 21m54-21q-3 13-12 21', gold, 1.7, .88) +
      path('M181 399l27-14q19 23 48 34 29-11 48-34l27 14q47 15 71 34l-27 79H137l-27-79q24-19 71-34Z', ref(ids.satin), ink, 2.25) +
      path('M113 433q27 22 40 79h-16Zm286 0q-27 22-40 79h16Z', clothShade, 'none', 1, ' opacity=".13"') +
      path('M203 391q17 27 53 37 36-10 53-37l13 13q-18 29-51 45l-15-12-15 12q-33-16-51-45Z', fabric, ink, 1.55) +
      line('M192 404q25 30 49 38l15-10 15 10q25-9 49-38m-68 37-20 71m28-71 20 71M120 435l23 77m249-77-23 77', gold, 1.85, .81) +
      line('M162 414q-18 19-18 34m206-34q18 19 18 34', '#fff9f2', 2.5, .86) +
      embroidery(149, 424, false, toned) + embroidery(363, 424, true, toned) +
      line('M239 416l-10 10 27 50 27-50-10-10', gold, 1.65) +
      jewel(256, 414, .77, iris, metal, ink) + jewel(256, 474, 1.55, iris, metal, ink) +
      line(knot, gold, 1.1, .65).replace('<path ', '<path transform="translate(202 480)" ') +
      line(knot, gold, 1.1, .65).replace('<path ', '<path transform="translate(310 480)" '),
    cravat: () =>
      path('M197 359q18 23 59 41 41-18 59-41l13 28-10 49-62 63-62-63-10-49Z', fabric, ink, outer) +
      path('M179 391l45 35 15 86h-69l-44-67 17-28Zm154 0-45 35-15 86h69l44-67-17-28Z', clothShade, ink, 2.45) +
      line('M148 420l-15 24 44 61m187-85 15 24-44 61m-144-108 27 31m103-31-27 31', goldLight, 2.1, .89) +
      path('M210 373l46 36 46-36-9 33-37 28-37-28Z', trim, ink, 1.8) +
      path('M256 414q-24 18-37 53l16-3-1 22 22-8 22 8-1-22 16 3q-13-35-37-53Z', trim, ink, 1.9) +
      path('M255 427q-7 12-13 40l13-9 10 13c-3-22-7-36-10-44Z', clothShade, 'none', 1, ' opacity=".39"') +
      line('M250 423q-12 15-18 36m30-36q12 15 18 36m-24-25v35', gold, 1.45, .85) +
      jewel(256, 420, 1.17, iris, metal, ink) +
      jewel(164, 434, .78, iris, metal, ink) + jewel(348, 434, .78, iris, metal, ink) +
      line('M165 443q15 26 36 28m146-28q-15 26-36 28', goldLight, 1.65, .87),
    sailor: () =>
      path('M200 393q25 19 56 20 31-1 56-20l47 16-54 70-49-27-49 27-54-70Z', trim, ink, outer) +
      line('M167 414l42 53 47-26 47 26 42-53m-166 1 34 42 43-22 43 22 34-42', clothShade, 2.1, .87) +
      path('M250 448q-24-23-47-14-4 22 10 43l33-16-13 39 20-9 4-22 12 25 17 6-16-40 31 15q12-21 7-41-22-8-47 14Z', fabric, ink, outer) +
      line('M211 440q21 2 41 15m49-15q-21 2-41 15m-27 40 16-34m34 30-17-30', clothLight, 1.6, .83) +
      jewel(256, 455, .72, accent, metal, ink),
    cloak: () =>
      path('M197 366q19 15 43 30l16 30 16-30q24-15 43-30l22 24 15 19q41 10 78 48l-9 55h-66l-20-93-79 41-79-41-20 93H91l-9-55q37-38 78-48l15-19Z', fabric, ink, outer) +
      path('M197 373q27 28 59 58 32-30 59-58l12 13-15 32-56 32-56-32-15-32Z', clothShade, ink, 1.9) +
      line('M191 386q21 29 65 56 44-27 65-56m-145 25q-16 37-23 89m183-89q16 37 23 89', goldLight, 2.35, .82) +
      line('M104 461q22-26 62-39m242 39q-22-26-62-39', clothLight, 1.8, .74) +
      jewel(256, 447, 1.34, iris, metal, ink) + line('M242 455q-15 16-7 43m35-43q15 16 7 43', gold, 1.55) +
      star(234, 499, 5, accent) + star(278, 499, 5, accent),
    armor: () =>
      path('M96 423q39-33 92-29l36-13 32 16 32-16 36 13q53-4 92 29l32 49-26 40H90l-26-40Z', fabric, ink, 2.85) +
      path('M85 437q31-30 91-35l-20 25-60 24-17 36-12-16Zm342 0q-31-30-91-35l20 25 60 24 17 36 12-16Z', coolMetal, ink, 2.3) +
      path('M199 380l57 24 57-24 25 15-21 36-61 20-61-20-21-36Z', trim, ink, outer) +
      path('M189 395l23 31 44 15 44-15 23-31-14-6-53 25-53-25Z', fabric, ink, 1.55) +
      path('M194 430l62 23 62-23 25 34-21 48H190l-21-48Z', fabric, ink, 2.45) +
      line('M178 461l78 26 78-26m-136-27 58 24 58-24m-58 55v23M98 455l61-27m255 27-61-27', coolMetal, 2.25, .9) +
      jewel(256, 418, .85, iris, metal, ink) + jewel(256, 476, 1.05, iris, metal, ink),
    robed: () => wrap(true, false),
    linen: () => wrap(false, false),
    kimono: () => wrap(false, true),
    leather: () =>
      path('M208 365l48 32 48-32 25 29-15 41-58 29-58-29-15-41Z', fabric, ink, outer) +
      path('M211 376l45 28 45-28 15 17-12 33-48 22-48-22-12-33Z', clothShade, ink, 1.55) +
      line('M202 395l13 27 41 21 41-21 13-27', goldLight, 1.3, .86) +
      line('M255 452v60m-57-72-23 37-13 35m152-72 23 37 13 35', clothShade, 2.5, .87) +
      path('M224 437q32 7 64 0l2 14q-34 9-68 0Z', metal, ink, 1.8) +
      jewel(256, 446, .97, iris, metal, ink) + jewel(256, 480, .52, accent, metal, ink),
    knit: () =>
      path('M215 369q40 16 82 0l13 34q-22 27-54 30-33-3-54-30Z', fabric, ink, outer) +
      path('M208 399q49 30 96 0l6 4q-19 27-54 30-34-3-54-30Z', clothShade, 'none', 1, ' opacity=".44"') +
      line('M213 383q46 16 86 0', clothLight, 1.5, .76) +
      Array.from({ length: 13 }, (_, index) => {
        const x = 213 + index * 7.15;
        const h = 8 * Math.sin(Math.PI * index / 12);
        return line(`M${x} ${376 + h}q${(256 - x) / 15} 18 ${(x - 256) / 14} 34`, clothShade, 1.35, .79);
      }).join('') +
      line('M160 456q24 7 28 56m165-56q-24 7-28 56M145 472q16 7 19 38m203-38q-16 7-19 38', clothLight, 1.9, .77) +
      line('M243 443q-10 16 4 28t2 41m20-69q10 16-4 28t-2 41', goldLight, 1.6, .53),
    tee: () =>
      path('M205 384q10 26 51 30 41-4 51-30l19 10q-11 39-70 44-58-5-70-44Z', fabric, ink, outer) +
      line('M196 394q15 32 60 36 45-4 60-36m-132 20-18 22m162-22 18 22', clothLight, 1.8, .79) +
      star(333, 468, 9, goldLight, .92) + star(349, 456, 4, toned, .8),
  };
  function wrap(dark, kimono) {
    const first = dark ? fabric : trim;
    const second = dark ? clothShade : fabric;
    return path('M205 378q13 20 51 40 34-21 51-40l21 14-34 57-38 20-38-20-34-57Z', second, ink, outer) +
      path('M287 382l31 11q-21 33-62 63l-37 27-19-24q49-36 87-77Z', first, ink, outer) +
      path('M222 383q37 34 79 56l-39 73h-53l53-64q-24-13-70-57Z', first, ink, outer) +
      line('M212 387q38 39 69 59l-50 66m77-120-60 61m14 8-34 45', goldLight, 2.1, .87) +
      embroidery(110, 436, false, toned, .67) + embroidery(402, 436, true, toned, .67) +
      (kimono ? star(258, 456, 8, goldLight, .86) : jewel(250, 473, .48, accent, metal, ink));
  }
  return '<g data-layer="collar">' + styles[config.collar]() + '</g>';
}
