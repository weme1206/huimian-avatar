import { normalize } from './avatar.js';
import { looks, partOptions, presets } from './catalog.js';

// Change compatible details while retaining the visual identity and palette of a preset.
export function randomAvatar(current, locked = {}, random = Math.random) {
  const config = normalize(current);
  const pinned = Object.keys(looks).filter(part => part !== 'rig' && locked[part]);
  const candidates = presets.filter(({ config: seed }) =>
    (!locked.rig || seed.rig === config.rig) &&
    pinned.every(part => Object.hasOwn(partOptions(part, seed.rig), config[part])),
  );
  if (!candidates.length) return config;
  const pick = choices => choices[Math.floor(random() * choices.length)];
  const seed = pick(candidates).config;
  const next = normalize(seed);
  for (const part of pinned) next[part] = config[part];

  const elder = next.age === 'elder';
  const rugged = next.rig === 'demon' || next.presentation === 'masculine';
  const hooded = ['hood', 'witch', 'wizard', 'helmet'].includes(next.headwear);
  const variants = [
    ['face', .45, rugged ? ['oval', 'square', 'diamond', 'long'] : ['oval', 'round', 'heart', 'diamond']],
    ['hair', .38, elder ? ['braid', 'recede', 'bun', 'waves'] : hooded ? ['side', 'crop', 'braid', 'waves'] :
      rugged ? ['crop', 'spikes', 'recede', 'bun'] : ['side', 'cascade', 'bob', 'curtain', 'pony', 'waves', 'flips']],
    ['brows', .31, elder ? ['elder', 'soft', 'straight'] : rugged ? ['stern', 'thick', 'straight'] : ['soft', 'angle', 'straight']],
    ['eyes', .34, next.rig === 'skull' ? ['glow', 'hollow'] : next.rig === 'demon' ? ['slit', 'glow', 'up'] :
      elder ? ['narrow', 'smile', 'sleepy'] : rugged ? ['almond', 'narrow', 'up'] : ['almond', 'round', 'star', 'opal', 'up']],
    ['nose', .28, elder ? ['hook', 'straight', 'round'] : rugged ? ['straight', 'point', 'soft'] : ['soft', 'round', 'point']],
    ['mouth', .36, next.rig === 'demon' ? ['fang', 'neutral'] : elder ? ['smile', 'neutral', 'sad', 'grin'] : ['smile', 'neutral', 'pout', 'grin']],
    ['earrings', .47, rugged ? ['none', 'stud', 'hoop'] : ['none', 'leaf', 'stardrop', 'chain', 'stud']],
    ['markings', .35, next.rig === 'skull' ? ['none', 'rune', 'scar'] : next.rig === 'yokai' ? ['fox', 'rune'] :
      rugged ? ['none', 'scar', 'rune'] : ['none', 'freckles', 'blush']],
  ];
  for (const [part, chance, variantsForPart] of variants) {
    if (locked[part] || random() >= chance) continue;
    const allowed = partOptions(part, next.rig);
    const choices = variantsForPart.filter(value => Object.hasOwn(allowed, value));
    if (choices.length) next[part] = pick(choices);
  }
  return next;
}
