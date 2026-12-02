import { looks, partOptions, presets, rigDefaults } from './catalog.js';
import { backdrop, portraitPaint } from './paint.js';
import { faceAnchors, humanFace, skullFace } from './face.js';
import { renderBackHair, renderFrontHair } from './hair.js';
import { renderBody, renderCollar, renderNeck } from './costume.js';
import { renderBackHat, renderBeard, renderEar, renderEarring, renderHat, showTuckedEar } from './adornments.js';

const defaultConfig = {
  rig: 'human', presentation: 'neutral', age: 'youth', face: 'oval', ears: 'human',
  hair: 'side', brows: 'soft', eyes: 'almond', nose: 'soft', mouth: 'smile',
  beard: 'none', earrings: 'none', headwear: 'none', collar: 'sailor', markings: 'none',
  colors: { skin: '#ffd7c7', hair: '#9b78cf', iris: '#54c6a2', cloth: '#366364', accent: '#ebc77e' },
  background: { mode: 'solid', color: '#30244a' },
};

const defaults = {
  ...Object.fromEntries(Object.entries(rigDefaults).map(([rig, presetId]) => [
    rig, presets.find(preset => preset.id === presetId).config,
  ])),
  human: defaultConfig,
};

const frames = Object.freeze({
  full: '0 0 512 512', head: '58 16 396 355', face: '127 133 258 258',
  eyes: '155 181 202 126', nose: '205 239 102 90', mouth: '189 271 134 94',
  beard: '148 264 216 248', collar: '96 342 320 170', ear: '284 164 173 173',
  foxEar: '321 39 125 147', hat: '61 0 390 237',
});

const escapeAttribute = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
}[character]));

function safeColor(color, fallback) {
  return typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : fallback;
}

function stableId(value) {
  let a = 2166136261;
  let b = 0x9e3779b9;
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    a = Math.imul(a ^ code, 16777619);
    b = Math.imul(b ^ code, 1597334677);
  }
  return (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36);
}

/** Normalize saved or third-party configs, using the same options as the editor. */
export function normalize(input = {}) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const rig = typeof source.rig === 'string' && Object.hasOwn(looks.rig, source.rig) ? source.rig : 'human';
  const fallback = defaults[rig];
  const config = { schemaVersion: 1 };
  for (const part of Object.keys(looks)) {
    const value = source[part];
    const choices = partOptions(part, rig);
    config[part] = typeof value === 'string' && Object.hasOwn(choices, value) ? value : fallback[part];
  }
  config.rig = rig;
  config.colors = Object.fromEntries(Object.entries(fallback.colors).map(([field, color]) => [
    field, safeColor(source.colors?.[field], color),
  ]));
  config.background = {
    mode: source.background?.mode === 'transparent' ? 'transparent' : 'solid',
    color: safeColor(source.background?.color, fallback.background.color),
  };
  for (const field of ['label', 'name']) {
    if (typeof source[field] === 'string') config[field] = source[field];
  }
  return config;
}

/** Render a self-contained SVG with optional namespacing for inline copies. */
export function renderAvatar(input = {}, options = {}) {
  const config = normalize(input);
  const frame = typeof options?.frame === 'string' && Object.hasOwn(frames, options.frame) ? options.frame : 'full';
  const namespace = typeof options?.idPrefix === 'string' && /^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(options.idPrefix)
    ? options.idPrefix
    : 'huimian';
  const paint = portraitPaint(config, namespace + '-' + stableId(JSON.stringify(config)));
  const { rig, hair, headwear } = config;
  const a = faceAnchors(config);
  const label = escapeAttribute(config.label || (config.name || '二次元头像') + ' · ' + looks.rig[rig]);
  const isSkull = rig === 'skull';
  const tuckRight = showTuckedEar(config);
  const crownClip = paint.ids.hair + '-under-hat';
  const hideCrown = ['witch', 'wizard', 'helmet'].includes(headwear) && !isSkull;
  const clip = hideCrown
    ? '<clipPath id="' + crownClip + '"><path d="M0 155Q216 124 512 141V512H0Z"/></clipPath>'
    : '';
  const underHat = artwork => hideCrown && artwork
    ? '<g clip-path="url(#' + crownClip + ')">' + artwork + '</g>'
    : artwork;

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="' + frames[frame] +
      '" role="img" aria-label="' + label + '">',
    '<defs>' + paint.defs + clip + '</defs>',
    config.background.mode === 'transparent' ? '' : backdrop(paint),
    renderBackHat(config, paint),
    underHat(renderBackHair(hair, paint)),
    renderBody(paint),
    renderNeck(config, paint, a),
    renderCollar(config, paint),
    renderEar(config, paint, a, -1),
    tuckRight ? '' : renderEar(config, paint, a, 1),
    isSkull ? skullFace(config, paint) : humanFace(config, paint, a),
    renderBeard(config, paint, a),
    renderEarring(config, paint, a, -1),
    tuckRight ? '' : renderEarring(config, paint, a, 1),
    underHat(renderFrontHair(hair, paint)),
    tuckRight ? renderEar(config, paint, a, 1) + renderEarring(config, paint, a, 1) : '',
    renderHat(config, paint),
    '</svg>',
  ].join('');
}

export default renderAvatar;
