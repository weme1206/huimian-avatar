function options(entries) {
  return Object.freeze(Object.fromEntries(entries.split('|').map(entry => entry.split(':'))));
}

export const looks = Object.freeze({
  presentation: options('feminine:女性|masculine:男性|neutral:中性'),
  rig: options('human:人类|elf:精灵|skull:骷髅|demon:魔物|yokai:妖怪'),
  age: options('youth:青年|adult:成年|elder:老年|none:不适用'),
  face: options('oval:鹅蛋脸|round:圆脸|heart:心形脸|diamond:菱形脸|square:方下颌|long:长脸'),
  ears: options('human:圆耳|point:尖耳|long:长尖耳|fox:狐耳|none:无'),
  hair: options('side:侧分长发|cascade:叠刘海长辫|bob:齐刘海短发|flips:翻卷短发|pony:高马尾|waves:波浪长发|bun:古式束发|crop:利落短发|curtain:中分长发|braid:侧辫|spikes:碎刺短发|recede:后梳短发|bald:光头'),
  brows: options('soft:柔和弯眉|straight:平眉|angle:挑眉|stern:剑眉|thick:浓眉|elder:长眉|none:无'),
  eyes: options('almond:杏眼|round:圆眼|up:上挑眼|narrow:细长眼|smile:笑眼|sleepy:半睁眼|slit:竖瞳眼|star:星瞳眼|opal:双色宝石眼|glow:幽光眼|hollow:空眼窝'),
  nose: options('soft:小鼻尖|point:尖鼻|straight:直鼻|hook:鹰钩鼻|round:圆鼻|bone:鼻孔'),
  mouth: options('smile:浅笑|neutral:平唇|grin:露齿笑|pout:抿嘴|sad:撇嘴|fang:尖牙|teeth:骨齿'),
  beard: options('none:无|stubble:短胡茬|moustache:八字胡|goatee:山羊胡|full:络腮胡|sage:长髯'),
  earrings: options('none:无|leaf:叶形耳坠|hoop:圆环耳饰|stud:宝石耳钉|chain:流苏耳饰|stardrop:星坠长链'),
  headwear: options('none:无|moon:月牙发夹|bow:蝴蝶结|beret:宝石礼帽|plume:羽纹发饰|witch:宽檐尖帽|wizard:旧尖帽|pin:玉簪|horns:短角|hood:兜帽|circlet:额冠|helmet:骑士护额'),
  collar: options('forest:林纹高领|starcoat:刺绣礼服|cravat:褶皱礼领|sailor:水手领|cloak:斗篷领|armor:板甲护颈|robed:古式交领|linen:浅色交领|knit:针织立领|leather:皮革立领|kimono:和式衣领|tee:圆领'),
  markings: options('none:无|freckles:雀斑|fox:狐火面纹|scar:眼角疤痕|rune:额间咒印|blush:腮红'),
});

export const palettes = Object.freeze({
  skin: options('#ffd7c7:蜜桃|#f6c6a9:杏色|#e5ac85:暖沙|#c98768:焦糖|#9c5e51:红棕|#6f4547:深棕|#9ebec5:雾青|#b46a79:赤莓|#d6bee3:淡紫|#eee3ce:象牙|#cec8b6:灰骨'),
  hair: options('#9b78cf:月雾紫|#363346:墨黑|#784f55:可可棕|#dca585:铜金|#d2d7ee:银白|#d479a2:莓粉|#487d73:松绿|#6279c3:钴蓝|#a54665:绛红|#ead0a0:蜂蜜金'),
  iris: options('#54c6a2:翠绿|#88aadf:晴蓝|#b395e0:紫晶|#d7904f:琥珀|#d75b6d:朱红|#8f5c52:茶棕|#a5e5e9:冰蓝|#a9a0b2:烟灰'),
  cloth: options('#366364:松石|#454068:暮紫|#31405e:海军蓝|#79576e:莓紫|#a4a9bd:银灰|#769697:黛绿|#b6a48e:烟砂|#824455:胭脂|#ded9d1:月白|#4e4b59:炭灰'),
  accent: options('#ebc77e:香槟金|#c0c9e6:亮银|#8ed0ba:薄荷玉|#e493a6:莓珊瑚|#ac8ce3:紫水晶|#eeae88:蜜橘'),
  background: options('#30244a:夜紫|#4f3362:暮云|#795670:雾莓|#263c4f:深蓝|#304c53:山青|#75414e:暮红|#ced1ed:浅雾|#e6c8c0:桃粉|#ddd6be:麦白|#262636:深灰'),
});

export const colorThemes = Object.freeze([
  Object.freeze({ id: 'moonlight', label: '月下微光', colors: Object.freeze({ skin: '#d6bee3', hair: '#9b78cf', iris: '#a5e5e9', cloth: '#454068', accent: '#c0c9e6' }), background: '#30244a' }),
  Object.freeze({ id: 'sakura', label: '樱花信笺', colors: Object.freeze({ skin: '#f6c6a9', hair: '#d479a2', iris: '#b395e0', cloth: '#79576e', accent: '#e493a6' }), background: '#66465f' }),
  Object.freeze({ id: 'forest', label: '深林来信', colors: Object.freeze({ skin: '#ffd7c7', hair: '#487d73', iris: '#54c6a2', cloth: '#366364', accent: '#8ed0ba' }), background: '#304c53' }),
  Object.freeze({ id: 'ember', label: '赤焰晚霞', colors: Object.freeze({ skin: '#b46a79', hair: '#a54665', iris: '#d7904f', cloth: '#824455', accent: '#eeae88' }), background: '#573541' }),
  Object.freeze({ id: 'starlit', label: '星雪晴空', colors: Object.freeze({ skin: '#eee3ce', hair: '#d2d7ee', iris: '#88aadf', cloth: '#4e4b59', accent: '#ebc77e' }), background: '#34415c' }),
  Object.freeze({ id: 'honey', label: '蜂蜜故事', colors: Object.freeze({ skin: '#f6c6a9', hair: '#ead0a0', iris: '#d7904f', cloth: '#79576e', accent: '#ebc77e' }), background: '#664c4c' }),
]);

const common = {
  presentation: 'feminine', rig: 'elf', age: 'youth', face: 'heart', ears: 'long',
  hair: 'side', brows: 'soft', eyes: 'up', nose: 'soft', mouth: 'smile',
  beard: 'none', earrings: 'leaf', headwear: 'moon', collar: 'forest', markings: 'none',
};

const baseColors = {
  skin: '#ffd7c7', hair: '#9b78cf', iris: '#54c6a2', cloth: '#366364', accent: '#ebc77e',
};

function preset(id, name, subtitle, choices, colors, background) {
  return Object.freeze({
    id, name, subtitle,
    config: Object.freeze({
      schemaVersion: 1,
      ...common,
      ...choices,
      colors: Object.freeze({ ...baseColors, ...colors }),
      background: Object.freeze({ color: background, mode: 'solid' }),
    }),
  });
}

export const presets = Object.freeze([
  preset('atelier', '星庭见习生', '人类 · 青年', { rig: 'human', ears: 'human', face: 'heart', hair: 'cascade', eyes: 'opal', mouth: 'neutral', headwear: 'beret', collar: 'starcoat', earrings: 'stardrop' }, { skin: '#f8ded6', hair: '#8790d1', iris: '#7461b5', cloth: '#50567e', accent: '#c9b58e' }, '#f1edf6'),
  preset('moon-elf', '月林精灵', '精灵 · 青年', { hair: 'side', eyes: 'almond', earrings: 'leaf', collar: 'forest' }, { skin: '#f4d5cf', hair: '#7896ad', iris: '#509c98', cloth: '#3b656b', accent: '#dfc58e' }, '#b6c7c8'),
  preset('spring', '春日少女', '人类 · 青年', { rig: 'human', ears: 'human', face: 'round', hair: 'bob', eyes: 'round', headwear: 'bow', collar: 'sailor', markings: 'blush', earrings: 'stud' }, { hair: '#d479a2', iris: '#b395e0', cloth: '#79576e', accent: '#e493a6' }, '#66465f'),
  preset('witch', '星夜魔女', '人类 · 青年', { rig: 'human', ears: 'human', face: 'diamond', hair: 'waves', eyes: 'almond', headwear: 'witch', collar: 'cloak', earrings: 'chain' }, { hair: '#66558f', iris: '#b395e0', cloth: '#454068' }, '#342849'),
  preset('knight', '银庭骑士', '人类 · 成年', { presentation: 'masculine', rig: 'human', age: 'adult', face: 'square', ears: 'human', hair: 'crop', brows: 'stern', eyes: 'narrow', nose: 'straight', mouth: 'neutral', earrings: 'none', headwear: 'helmet', collar: 'armor', markings: 'scar' }, { skin: '#e5ac85', hair: '#564763', iris: '#88aadf', cloth: '#a4a9bd', accent: '#c0c9e6' }, '#34415c'),
  preset('sage', '古武老者', '人类 · 老年', { presentation: 'masculine', rig: 'human', age: 'elder', face: 'square', ears: 'human', hair: 'bun', brows: 'elder', eyes: 'narrow', nose: 'straight', mouth: 'neutral', beard: 'sage', earrings: 'none', headwear: 'pin', collar: 'robed' }, { skin: '#e5ac85', hair: '#d2d7ee', iris: '#8f5c52', cloth: '#526967', accent: '#8ed0ba' }, '#344e4b'),
  preset('bone', '骨灯行者', '骷髅', { presentation: 'neutral', rig: 'skull', age: 'none', face: 'diamond', ears: 'none', hair: 'bald', brows: 'none', eyes: 'glow', nose: 'bone', mouth: 'teeth', earrings: 'none', headwear: 'hood', collar: 'cloak', markings: 'rune' }, { skin: '#eee3ce', iris: '#a5e5e9', cloth: '#454068' }, '#3b354e'),
  preset('demon', '赤角魔物', '魔物 · 成年', { presentation: 'neutral', rig: 'demon', age: 'adult', face: 'square', ears: 'point', hair: 'spikes', brows: 'thick', eyes: 'slit', nose: 'point', mouth: 'fang', earrings: 'hoop', headwear: 'horns', collar: 'leather', markings: 'rune' }, { skin: '#b46a79', hair: '#40313e', iris: '#e6944a', cloth: '#824455' }, '#573541'),
  preset('fox', '狐火妖怪', '妖怪 · 青年', { presentation: 'neutral', rig: 'yokai', face: 'heart', ears: 'fox', hair: 'curtain', brows: 'angle', eyes: 'slit', nose: 'soft', mouth: 'smile', earrings: 'none', headwear: 'none', collar: 'kimono', markings: 'fox' }, { skin: '#f6c6a9', hair: '#d2d7ee', iris: '#d7904f', cloth: '#ded9d1', accent: '#e493a6' }, '#685252'),
  preset('haggard', '沼泽老巫婆', '人类 · 老年', { rig: 'human', age: 'elder', face: 'long', ears: 'human', hair: 'braid', brows: 'elder', eyes: 'sleepy', nose: 'hook', mouth: 'sad', headwear: 'wizard', collar: 'cloak', earrings: 'hoop' }, { skin: '#c8a47f', hair: '#a8adc3', iris: '#a6a15f', cloth: '#52625a' }, '#40473d'),
  preset('cultivator', '云山修士', '人类 · 成年', { presentation: 'neutral', rig: 'human', age: 'adult', face: 'long', ears: 'human', hair: 'bun', brows: 'straight', eyes: 'almond', nose: 'point', mouth: 'neutral', earrings: 'none', headwear: 'pin', collar: 'linen' }, { hair: '#393749', iris: '#717ba2', cloth: '#ded9e3', accent: '#8ed0ba' }, '#546478'),
  preset('grandpa', '旅店老爷爷', '人类 · 老年', { presentation: 'masculine', rig: 'human', age: 'elder', face: 'round', ears: 'human', hair: 'recede', brows: 'elder', eyes: 'smile', nose: 'round', mouth: 'grin', beard: 'moustache', earrings: 'none', headwear: 'none', collar: 'knit' }, { skin: '#f6c6a9', hair: '#d2d7ee', iris: '#8f5c52', cloth: '#b6a48e' }, '#664c4c'),
  preset('frost', '霜羽术士', '人类 · 青年', { rig: 'human', presentation: 'neutral', ears: 'human', face: 'oval', hair: 'flips', brows: 'straight', eyes: 'up', headwear: 'plume', collar: 'cravat', earrings: 'stud' }, { skin: '#f5dad1', hair: '#c5d5ea', iris: '#4f9abb', cloth: '#313f6d', accent: '#bfdeed' }, '#b9c7d9'),
]);

export const rigDefaults = Object.freeze({
  human: 'spring', elf: 'moon-elf', skull: 'bone', demon: 'demon', yokai: 'fox',
});

const humanEyes = ['almond', 'round', 'up', 'narrow', 'smile', 'sleepy', 'slit', 'star', 'opal'];
const livingOptions = {
  ears: ['human', 'point', 'long'],
  age: ['youth', 'adult', 'elder'],
  eyes: humanEyes,
  nose: ['soft', 'point', 'straight', 'hook', 'round'],
  mouth: ['smile', 'neutral', 'grin', 'pout', 'sad', 'fang'],
};

const rigOptions = {
  human: livingOptions,
  elf: livingOptions,
  demon: { ...livingOptions, eyes: [...humanEyes, 'glow'] },
  yokai: { ...livingOptions, ears: ['fox', 'point', 'human'] },
  skull: {
    presentation: ['neutral'], age: ['none'], face: ['diamond'], ears: ['none'], hair: ['bald'],
    brows: ['none'], eyes: ['glow', 'hollow'], nose: ['bone'], mouth: ['teeth'],
    beard: ['none'], earrings: ['none'],
    headwear: ['none', 'hood', 'witch', 'wizard', 'horns', 'circlet', 'helmet', 'beret'],
    markings: ['none', 'rune', 'scar'],
  },
};

const optionsByRig = Object.fromEntries(Object.entries(rigOptions).map(([rig, filters]) => [
  rig,
  Object.fromEntries(Object.entries(filters).map(([part, allowed]) => [
    part, Object.freeze(Object.fromEntries(allowed.map(id => [id, looks[part][id]]))),
  ])),
]));

export function partOptions(part, rig) {
  if (!Object.hasOwn(looks, part)) return {};
  const options = Object.hasOwn(optionsByRig, rig) ? optionsByRig[rig] : optionsByRig.human;
  return Object.hasOwn(options, part) ? options[part] : looks[part];
}
