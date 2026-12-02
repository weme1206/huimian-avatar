import { colorThemes, looks, palettes, partOptions, presets } from './catalog.js';
import { normalize, renderAvatar } from './avatar.js';

const $ = selector => document.querySelector(selector);
const icons = {
  check: '<svg aria-hidden="true"><use href="#i-check"/></svg>',
  lock: '<svg aria-hidden="true"><use href="#i-lock"/></svg>',
};

const categories = [
  { id: 'identity', label: '形象', heading: '角色底模', hint: '先选角色的基本特征，其余部件会自动适配。', parts: ['presentation', 'rig', 'age', 'face', 'ears'] },
  { id: 'hair', label: '发型', heading: '每一款，都是你的角色', hint: '自由换发型；发型、发色随时可单独调整。', parts: ['hair'] },
  { id: 'eyes', label: '眼睛', heading: '给角色一双会说话的眼睛', hint: '一键换眼形，再单独调整眉型与瞳色。', parts: ['eyes', 'brows'] },
  { id: 'features', label: '五官', heading: '让角色有自己的表情', hint: '选择贴合角色气质的鼻型、唇形和面纹。', parts: ['nose', 'mouth', 'markings'] },
  { id: 'style', label: '饰品', heading: '角色的点睛一笔', hint: '发饰、耳饰、胡须都可跨主题组合。', parts: ['headwear', 'earrings', 'beard'] },
  { id: 'clothing', label: '衣领', heading: '一眼认出角色', hint: '用衣领和服饰定下骑士、魔女或修士的风格。', parts: ['collar'] },
  { id: 'palette', label: '配色', heading: '让角色拥有自己的颜色', hint: '可直接输入任意 HEX 颜色，预设色也可随手替换。', parts: [] },
];

const paletteFields = [
  { id: 'skin', label: '肤色／骨色', descriptor: 'SKIN' },
  { id: 'hair', label: '发色', descriptor: 'HAIR' },
  { id: 'iris', label: '瞳色', descriptor: 'IRIS' },
  { id: 'cloth', label: '衣领', descriptor: 'CLOTH' },
  { id: 'accent', label: '饰品', descriptor: 'ACCENT' },
];

const presetQuotes = {
  'moon-elf': '沿着月色，去往森林更深的地方。',
  spring: '花开正好，刚好遇见新的故事。',
  witch: '今晚的月光，正好可以施一个小小的愿望。',
  knight: '剑锋所向，是心甘情愿守护的地方。',
  sage: '听山风，也听云卷云舒。',
  bone: '骨灯未灭，旅程尚未结束。',
  demon: '赤焰之下，藏着一颗自由的心。',
  fox: '月光为证，狐火照亮归途。',
  haggard: '别怕那口坩埚，真正的魔法在心里。',
  cultivator: '清风行道，山月入怀。',
  grandpa: '进来坐坐，我刚好泡了壶好茶。',
};

const partNames = {
  presentation: '性别', rig: '种族', age: '年龄', face: '脸型', ears: '耳型', hair: '发型',
  brows: '眉毛', eyes: '眼形', nose: '鼻子', mouth: '嘴型', markings: '面纹',
  headwear: '发饰', earrings: '耳环', beard: '胡须', collar: '衣领',
};
const partGlyphs = { presentation: '✳', rig: '◉', age: '⌁', face: '◒', ears: '❧', hair: '∿', brows: '⌒', eyes: '◉', nose: '⌁', mouth: '⌣', markings: '✳', headwear: '✧', earrings: '◌', beard: '〰', collar: '⌑' };

const artPaths = {
  side: 'M10 44q-4-29 17-36 30-9 45 13l-1 26-9-9-12-28Q36 55 12 70l-4-1Z',
  bob: 'M10 39Q9 8 38 8t28 31l-8 28-6-8 2-20-9-8-9 7-8-8-12 12 1 18Z',
  pony: 'M47 11q28-22 25 6-1 17 6 29-18-4-22-19ZM9 42Q8 11 37 10t25 30l-8 8-5-22q-15 16-31 15Z',
  waves: 'M11 39Q8 9 37 8t31 32q-6 12 0 19l-10-2-4-13 7 10-11 3-7-11 6-15-12 10-9-8-12 23-10 3 5-20Z',
  bun: 'M31 10q-1-9 9-9t10 9l-6 5-10-1ZM10 39Q8 12 38 11t28 29l-9 12q-11-4-20-19-10 14-21 19Z',
  crop: 'm13 43-5-10-3-9 8 2-2-9 13 4 2-12 12 9 11-10 3 9 11-2 6 11 4 11-8 10-6-13-11-6-7 11-8-7-15 18-3-12-5 8-6 7Z',
  curtain: 'M37 9Q10 7 9 36l-5 35 12-8 5-33 15-20 15 20 5 33 13 8-5-35Q64 7 37 9Z',
  braid: 'M10 41Q10 11 37 10t29 31l-7 15-4-22q-19 6-35-11-7 6-10 20l-1 11Zm46 12 10 5-7 8 9 8-12 2-6-13Z',
  spikes: 'm10 40-9-16 17 4-4-18 17 9 8-18 8 18 15-13-3 15 15-3-11 13 4 15-12-8-7 13-6-12-19 15 3-13-13 12Z',
  recede: 'M11 43Q12 8 38 10t28 29l-7 13-3-22q-16-13-34 0l-4 19ZM26 17q11-13 25-5',
};

function escapeText(input) {
  return String(input).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function svgData(markup) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup);
}

const startingConfig = structuredClone(presets[0].config);
const initialState = {
  config: structuredClone(startingConfig),
  paletteOverrides: {},
  locked: {},
  selectedCategory: 'hair',
  selectedPart: 'hair',
  selectedPreset: 'moon-elf',
};

let state;
let history = [];
let future = [];
let toastTimer;

function snapshot() {
  return JSON.stringify({
    config: state.config,
    paletteOverrides: state.paletteOverrides,
    locked: state.locked,
    selectedCategory: state.selectedCategory,
    selectedPart: state.selectedPart,
    selectedPreset: state.selectedPreset,
  });
}

function saveToLocal() {
  const status = $('#save-status');
  try {
    localStorage.setItem('huimian:design:v1', snapshot());
    status.textContent = '已保存到本机';
  } catch {
    status.textContent = '本机暂不可保存';
  }
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2300);
}

function describe(config) {
  const presentation = looks.presentation[config.presentation] ?? '原创';
  const rig = looks.rig[config.rig] ?? '角色';
  const age = looks.age[config.age] ?? '';
  const suffix = config.rig === 'skull' ? '不适用' : age;
  return { preset: presets.find(item => item.id === state.selectedPreset), line: [rig, suffix].filter(Boolean).join(' · '), presentation };
}

function refresh() {
  const config = state.config;
  const person = describe(config);
  const preset = person.preset;
  const name = preset?.name ?? '我的原创角色';
  $('#portrait').src = svgData(renderAvatar({
    ...config,
    name,
    background: { ...config.background, mode: 'transparent' },
  }));
  $('#portrait').alt = name + '的' + person.line + '头像预览';
  $('#character-name').textContent = name;
  $('#character-subtitle').textContent = person.line + ' · 呈现' + person.presentation;
  $('#portrait-caption').textContent = presetQuotes[state.selectedPreset] ?? '从一双眼睛开始，写下TA自己的故事。';
  $('#artboard-caption').innerHTML = '绘面档案&nbsp; / &nbsp;' + escapeText(looks.rig[config.rig]);
  $('#artboard').dataset.rig = config.rig;
  $('#artboard').style.setProperty('--art-background', config.background.color);
  $('#scene-tag').innerHTML = escapeText(String(presets.findIndex(item => item.id === state.selectedPreset) + 1).padStart(2, '0')) + ' <span>/ ' + escapeText(config.rig.toUpperCase()) + '</span>';
  $('#background-color').value = config.background.color;
  $('#transparent-background').checked = config.background.mode === 'transparent';
  $('#background-hex').textContent = config.background.color.toUpperCase();
  $('#undo').disabled = history.length === 0;
  $('#redo').disabled = future.length === 0;
  document.querySelectorAll('.preset-card').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.preset === state.selectedPreset));
  });
  renderTabs();
  renderAppearance();
  renderColors();
  saveToLocal();
}

function renderPresetList() {
  $('#preset-list').innerHTML = presets.map((preset, index) =>
    '<button type="button" class="preset-card" data-preset="' + escapeText(preset.id) + '" aria-pressed="false" title="' + escapeText(preset.name + ' · ' + preset.subtitle) + '">' +
    '<svg class="preset-check" aria-hidden="true"><use href="#i-check"/></svg><strong>' + escapeText(preset.name) + '</strong><span>' +
    escapeText(preset.subtitle + ' · ' + String(index + 1).padStart(2, '0')) + '</span></button>',
  ).join('');
}

function renderTabs() {
  const current = categories.find(category => category.id === state.selectedCategory) ?? categories[1];
  $('#category-tabs').innerHTML = categories.map((category, index) =>
    '<button type="button" role="tab" class="category-tab' + (category.id === current.id ? ' active' : '') +
    '" id="tab-' + category.id + '" aria-selected="' + String(category.id === current.id) +
    '" aria-controls="appearance" tabindex="' + (category.id === current.id ? '0' : '-1') +
    '" data-category="' + category.id + '"><span class="category-mark">' + String(index + 1).padStart(2, '0') + '</span>' +
    escapeText(category.label) + '</button>',
  ).join('');
  $('#editor-heading').innerHTML = '角色工坊 <span class="heading-index">STUDIO / 001</span>';
  const active = $('#category-tabs .active');
  active?.setAttribute('aria-current', 'page');
  $('#lock-part').hidden = current.id === 'palette';
  $('#lock-part').setAttribute('aria-pressed', String(Boolean(state.locked[state.selectedPart])));
  $('#presets-toggle').setAttribute('aria-expanded', String(!$('#presets-section').hidden));
  const parts = $('#part-tabs');
  state.selectedPart = current.parts.includes(state.selectedPart) ? state.selectedPart : current.parts[0];
  parts.innerHTML = current.id === 'palette' ? '' : current.parts.map(part =>
    '<button class="part-tab' + (part === state.selectedPart ? ' active' : '') + '" type="button" data-select-part="' +
    escapeText(part) + '" aria-pressed="' + String(part === state.selectedPart) + '"><span aria-hidden="true">' +
    escapeText(partGlyphs[part]) + '</span>' + escapeText(partNames[part]) + '</button>',
  ).join('');
}

function artThumbnail(category, item, config) {
  const label = escapeText(looks[category.parts[0]]?.[item] || '');
  let content = '';
  if (category.id === 'hair') {
    content = '<svg class="option-art hair-art" viewBox="0 0 74 74" aria-hidden="true"><defs><linearGradient id="hairOption_' + item + '" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="' + escapeText(config.colors.hair) + '"/><stop offset="1" stop-color="#604966"/></linearGradient></defs><path class="swatch-art" d="' + (artPaths[item] || artPaths.side) + '" fill="url(#hairOption_' + item + ')" stroke="#574762" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M23 44q0-22 15-23t15 23" fill="#f2cabc" stroke="#574762" stroke-width="1.7"/><path d="M32 45q5 3 9 0m-9 9h9" fill="none" stroke="#695163" stroke-width="1.7" stroke-linecap="round"/></svg>';
  } else if (category.parts[0] === 'rig') {
    const illustration = presets.find(value => value.config.rig === item)?.config ?? config;
    content = '<svg class="mini-portrait" viewBox="0 0 512 512" aria-hidden="true">' + renderAvatar(illustration) + '</svg>';
  } else if (category.id === 'identity' && category.parts[0] === 'face') {
    content = '<svg class="option-art" viewBox="145 82 222 232"><path d="' +
      ({ oval: 'M164 157Q170 95 256 91q86 4 92 66l-8 108q-4 52-84 91-80-39-84-91Z', round: 'M155 167Q165 89 256 92q91-3 101 75v86q-4 67-101 100-97-33-101-100Z', heart: 'M164 147q9-56 92-56t92 56l-10 117q-4 54-82 97-78-43-82-97Z', diamond: 'M165 163q7-70 91-72 84 2 91 72l-14 94q-7 58-77 104-70-46-77-104Z', square: 'M162 156q13-63 94-64 81 1 94 64l-6 108q-8 57-88 94-80-37-88-94Z', long: 'M167 148q6-57 89-59 83 2 89 59l-9 125q-8 54-80 86-72-32-80-86Z' })[item] +
      '" fill="' + config.colors.skin + '" stroke="#aa8792" stroke-width="8"/><path d="M192 210q18-17 41 0m38 0q20-17 43 0m-58 45v17m-19 44q19 14 38 0" fill="none" stroke="#624755" stroke-width="7" stroke-linecap="round"/></svg>';
  } else if (category.parts[0] === 'eyes') {
    const isVivid = ['up', 'slit', 'glow'].includes(config.eyes);
    content = '<svg class="option-art" viewBox="0 0 70 38" aria-hidden="true"><path d="' +
      (item === 'up' ? 'M5 21q17-23 32 1Q20 40 5 21m28 0q15-23 32 1Q49 40 33 21' : item === 'round' ? 'M8 19q1-18 13-18t14 18q-3 19-15 19T8 19m26 0q1-18 13-18t14 18q-3 19-15 19T34 19' : 'M5 20q16-17 31 0Q22 38 5 20m28 0q16-17 32 0Q49 38 33 20') +
      '" fill="#f6ecf4" stroke="#685063" stroke-width="2"/>' + (item === 'hollow'
      ? '<path d="M17 13q4-5 8 0v12q-4 5-8 0Zm25 0q4-5 8 0v12q-4 5-8 0Z" fill="' + config.colors.iris + '"/>'
      : '<circle cx="21" cy="20" r="' + (isVivid ? '8' : '6') + '" fill="' + config.colors.iris + '"/><circle cx="48" cy="20" r="' +
      (isVivid ? '8' : '6') + '" fill="' + config.colors.iris + '"/><circle cx="21" cy="20" r="' + (item === 'slit' ? '2' : '3') + '" fill="#29213a"/><circle cx="48" cy="20" r="' +
      (item === 'slit' ? '2' : '3') + '" fill="#29213a"/>') + '</svg>';
  } else {
    const short = {
      presentation: { feminine: '♀', masculine: '♂', neutral: '◇' },
      age: { youth: '18', adult: '30', elder: '70', none: '—' },
      ears: { human: '耳', point: '尖', long: '精', fox: '狐', none: '无' },
      brows: { soft: '∩', straight: '━', angle: '⌁', stern: '╱', thick: '━', elder: '∿', none: '—' },
      nose: { soft: '♧', point: '△', straight: '╵', hook: '↷', round: '◡', bone: '◌' },
      mouth: { smile: '⌣', neutral: '—', grin: '▱', pout: 'ᴗ', sad: '⌢', fang: '⌑', teeth: '▤' },
      beard: { none: '—', stubble: '···', moustache: '⌁', goatee: '◢', full: '◡', sage: '〰' },
      earrings: { none: '—', leaf: '❧', hoop: '◯', stud: '◆', chain: '⁙' },
      headwear: { none: '—', moon: '☾', bow: '⌘', witch: '△', wizard: '♧', pin: '♩', horns: '♢', hood: '∩', circlet: '⌒', helmet: '◒' },
      collar: { forest: '◇', sailor: '▽', cloak: '◁', armor: '▰', robed: '╲', linen: '╱', knit: '▤', leather: '▱', kimono: '×', tee: '◡' },
      markings: { none: '—', freckles: '···', fox: '⟋', scar: '／', rune: '✧', blush: '◌' },
      rig: { human: '人', elf: '精', skull: '骷', demon: '魔', yokai: '妖' },
    };
    const glyph = short[category.parts[0]]?.[item] ?? '✧';
    const extra = item === 'none' ? 'option-none' : '';
    content = '<span class="option-chip ' + extra + '" aria-hidden="true">' + escapeText(glyph) + '</span>';
  }
  return '<span class="option-thumb" aria-hidden="true">' + content + '</span>';
}

function renderAppearance() {
  const category = categories.find(item => item.id === state.selectedCategory);
  const selectedPart = state.selectedPart;
  $('#part-heading').textContent = partNames[selectedPart] ? '挑选' + partNames[selectedPart] : (category?.heading ?? '');
  $('#part-hint').textContent = category?.parts.length > 1 ? category.hint :
    (selectedPart === 'hair' ? '点击发型，即时预览；搭配专属发色，找到对的感觉。' : (category?.hint ?? ''));
  const grid = $('#option-grid');
  if (!category?.parts.length) {
    grid.innerHTML = '<span class="empty-options">切换上方色板，或拖动取色器输入任意 HEX 色号。</span>';
    $('#lock-part').setAttribute('aria-pressed', 'false');
    return;
  }

  const part = selectedPart;
  const value = state.config[part];
  grid.innerHTML = Object.entries(partOptions(part, state.config.rig)).map(([id, title]) => {
      const disabled = state.locked[part] && id !== state.config[part];
      return '<button type="button" class="option-card' + (id === state.config[part] ? ' selected' : '') +
        '" data-part="' + escapeText(part) + '" data-value="' + escapeText(id) +
        '" aria-pressed="' + String(id === state.config[part]) + '" aria-label="' + escapeText(title) + '" title="' + escapeText(title) +
        (disabled ? ' · 当前随机选项已锁定' : '') + '"' + (disabled ? ' disabled' : '') + '>' +
        artThumbnail({ ...category, parts: [part] }, id, state.config) +
        '<span class="option-name">' + escapeText(title) + '</span>' +
        '<span class="option-badge">' + icons.check + '</span></button>';
    }).join('');
  grid.dataset.value = value ?? '';
}

function renderColors() {
  const container = $('#color-controls');
  container.innerHTML = paletteFields.map(field => {
    const selected = state.config.colors[field.id];
    const swatches = Object.entries(palettes[field.id] ?? palettes.accent);
    return '<div class="color-row"><label for="color-' + field.id + '">' + escapeText(field.label) +
      '<span class="color-code">' + escapeText(field.descriptor) + '</span></label><div class="color-row-controls">' +
      '<div class="color-swatches" role="group" aria-label="' + escapeText(field.label) + '预设颜色">' +
      swatches.map(([color, name]) =>
        '<button type="button" class="tiny-swatch' + (selected.toLowerCase() === color.toLowerCase() ? ' active' : '') +
        '" style="--swatch:' + color + '" data-color-group="' + field.id + '" data-color="' + color +
        '" aria-label="' + escapeText(field.label + '：' + name) + '" aria-pressed="' +
        String(selected.toLowerCase() === color.toLowerCase()) + '" title="' + escapeText(name) + '"></button>',
      ).join('') + '</div><input class="swatch-input" id="color-' + field.id + '" type="color" value="' +
      escapeText(selected) + '" aria-label="自定义' + escapeText(field.label) + '"></div></div>';
  }).join('');
  const chosen = colorThemes.find(theme =>
    theme.background === state.config.background.color &&
    Object.entries(theme.colors).every(([key, value]) => state.config.colors[key] === value),
  )?.id;
  $('#theme-choices').innerHTML = colorThemes.map(theme =>
    '<button type="button" class="theme-card' + (theme.id === chosen ? ' active' : '') +
    '" data-theme="' + escapeText(theme.id) + '" aria-pressed="' + String(theme.id === chosen) +
    '"><span class="theme-harmony" aria-hidden="true"><i style="--swatch:' + theme.colors.hair +
    '"></i><i style="--swatch:' + theme.colors.iris + '"></i><i style="--swatch:' + theme.colors.accent +
    '"></i></span><span class="theme-label">' + escapeText(theme.label) + '</span></button>',
  ).join('');
}

function selectCategory(id, moveFocus = false) {
  if (!categories.some(item => item.id === id)) return;
  state.selectedCategory = id;
  render();
  if (moveFocus) $('#category-tabs [aria-selected="true"]')?.focus();
}

function commit(change, { preservePreset = true } = {}) {
  history.push(snapshot());
  if (history.length > 40) history.shift();
  future = [];
  change();
  if (preservePreset && change.changesAvatar !== false) {
    const matching = presets.find(preset => {
      const left = JSON.stringify(preset.config);
      const current = { ...state.config, name: undefined };
      return JSON.stringify(current) === left;
    });
    if (!matching) state.selectedPreset = null;
  }
  render();
}

function applyPreset(preset) {
  commit(() => {
    state.config = structuredClone(preset.config);
    state.selectedPreset = preset.id;
    state.locked = {};
  }, { preservePreset: true });
}

function changePart(part, value) {
  const available = partOptions(part, state.config.rig);
  if (!Object.hasOwn(available, value)) return;
  if (state.config[part] === value) return;
  commit(() => {
    const previousRig = state.config.rig;
    const previousConfig = structuredClone(state.config);
    state.config[part] = value;
    if (part === 'rig') {
      const matching = presets.find(preset => preset.config.rig === value);
      state.config = structuredClone(matching?.config ?? presets[0].config);
      state.config.rig = value;
      for (const candidate of [
        'presentation', 'age', 'face', 'ears', 'hair', 'brows', 'eyes',
        'nose', 'mouth', 'beard', 'earrings', 'headwear', 'collar', 'markings',
      ]) {
        if (Object.hasOwn(partOptions(candidate, value), previousConfig[candidate])) {
          state.config[candidate] = previousConfig[candidate];
        }
      }
      state.config.colors = structuredClone(previousConfig.colors);
      state.config.background = structuredClone(previousConfig.background);
      state.selectedPreset = null;
      if (previousRig !== value) state.locked = {};
      const message = looks.rig[value] + '底模已切换，兼容的造型和配色已为你保留。';
      window.setTimeout(() => showToast(message), 20);
    } else if (part === 'presentation') {
      state.config.presentation = value;
      state.selectedPreset = null;
    } else if (part === 'age' && value === 'elder' && state.config.presentation === 'masculine' && state.config.beard === 'none') {
      state.config.beard = 'sage';
    } else if (part === 'ears' && state.config.rig === 'yokai') {
      if (value === 'fox' || value === 'point') state.config.ears = 'fox';
    }
  });
}

function render() {
  renderPresetListSelection();
  refresh();
}

function renderPresetListSelection() {
  document.querySelectorAll('.preset-card').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.preset === state.selectedPreset));
  });
}

function restoreHistory(stack, other) {
  if (!stack.length) return;
  other.push(snapshot());
  const item = JSON.parse(stack.pop());
  state = { ...state, ...item };
  render();
}

function renderEverything() {
  renderPresetList();
  render();
}

function randomize() {
  const next = structuredClone(state.config);
  const identity = categories.find(category => category.id === 'identity');
  const rigLocked = Boolean(state.locked.rig);
  if (!rigLocked) {
    const constraints = Object.keys(state.locked)
      .filter(part => state.locked[part] && Object.hasOwn(next, part))
      .every(part => Object.hasOwn(partOptions(part, next.rig), next[part]));
    const rigs = Object.keys(looks.rig).filter(rig =>
      constraints && Object.keys(state.locked)
        .filter(part => state.locked[part] && Object.hasOwn(next, part))
        .every(part => Object.hasOwn(partOptions(part, rig), next[part])),
    );
    if (!rigs.length) {
      showToast('已锁定的部件与其他角色底模冲突。请解锁一项再试。');
      return;
    }
    const chosenRig = rigs[Math.floor(Math.random() * rigs.length)];
    const matching = presets.find(preset => preset.config.rig === chosenRig);
    if (matching) {
      const lockedValues = Object.fromEntries(Object.keys(state.locked)
        .filter(part => state.locked[part] && Object.hasOwn(next, part))
        .map(part => [part, state.config[part]]));
      Object.assign(next, structuredClone(matching.config), lockedValues, {
        colors: structuredClone(state.config.colors),
        background: structuredClone(state.config.background),
      });
    }
  }
  const ordered = categories.map(category => category === identity
    ? { ...identity, parts: ['rig', ...identity.parts.filter(part => part !== 'rig')] }
    : category);
  for (const category of ordered) {
    if (category.id === 'palette') continue;
    for (const part of category.parts) {
      if (state.locked[part]) continue;
      if (part === 'rig' && !rigLocked) continue;
      const entries = Object.entries(partOptions(part, next.rig));
      const options = entries.filter(([id]) => {
        if (part === 'presentation' && next.rig === 'skull') return id === 'neutral';
        if (part === 'age' && next.rig === 'skull') return id === 'none';
        if (part === 'beard' && id !== 'none' && ['feminine', 'neutral'].includes(next.presentation) && next.age !== 'elder') return false;
        if (part === 'hair' && next.rig === 'skull') return ['bald'].includes(id);
        if (part === 'headwear' && next.rig !== 'demon' && id === 'horns') return false;
        if (part === 'eyes' && next.rig !== 'skull' && id === 'glow') return false;
        if (part === 'ears' && next.rig === 'yokai') return id === 'fox';
        return true;
      });
      if (!options.length) continue;
      const pool = options.map(([id]) => id);
      const selected = pool[Math.floor(Math.random() * pool.length)];
      if (part === 'rig') {
        next.rig = selected;
      } else next[part] = selected;
    }
  }
  commit(() => {
    state.config = next;
    state.selectedPreset = null;
  });
  showToast('搭配好了！喜欢的部件可以单独锁定再试一次。');
}

function randomizeColors() {
  applyColorTheme(colorThemes[Math.floor(Math.random() * colorThemes.length)]);
}

function applyColorTheme(theme) {
  commit(() => {
    state.config.colors = structuredClone(theme.colors);
    state.config.background.color = theme.background;
  });
}

function download(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function fileSlug() {
  return presets.find(item => item.id === state.selectedPreset)?.id || 'my-avatar';
}

async function exportPng() {
  const button = $('#export-png');
  button.disabled = true;
  const text = button.textContent;
  button.textContent = '正在绘制…';
  try {
    const svg = renderAvatar(state.config);
    const img = new Image();
    img.decoding = 'async';
    img.src = svgData(svg);
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1024;
    const context = canvas.getContext('2d');
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(img, 0, 0, 1024, 1024);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('png');
    download(fileSlug() + '.png', blob, 'image/png');
    showToast('1024 × 1024 PNG 已下载。');
  } catch (error) {
    showToast('导出没有成功，再试一次就好。');
    console.error('[huimian] PNG export failed:', error);
  } finally {
    button.disabled = false;
    button.innerHTML = '<svg aria-hidden="true"><use href="#i-download"/></svg>导出 PNG';
    void text;
  }
}

async function copyConfig() {
  const data = JSON.stringify(state.config, null, 2);
  try {
    await navigator.clipboard.writeText(data);
  } catch {
    const area = document.createElement('textarea');
    area.value = data;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (!ok) {
      download(fileSlug() + '.json', data, 'application/json;charset=utf-8');
      showToast('复制暂不可用，已为你下载角色配置 JSON。');
      return;
    }
  }
  showToast('角色配置已复制，可直接交给开发者集成。');
}

function bindEvents() {
  $('#preset-list').addEventListener('click', event => {
    const button = event.target.closest('[data-preset]');
    const preset = presets.find(item => item.id === button?.dataset.preset);
    if (preset) applyPreset(preset);
  });
  $('#category-tabs').addEventListener('click', event => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) selectCategory(tab.dataset.category, true);
  });
  $('#part-tabs').addEventListener('click', event => {
    const button = event.target.closest('[data-select-part]');
    if (!button) return;
    state.selectedPart = button.dataset.selectPart;
    render();
  });
  $('#category-tabs').addEventListener('keydown', event => {
    const tab = event.target.closest('[role="tab"]');
    if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const index = categories.findIndex(item => item.id === tab.dataset.category);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? categories.length - 1 :
      (index + (event.key === 'ArrowRight' ? 1 : categories.length - 1)) % categories.length;
    selectCategory(categories[next].id, true);
  });
  $('#option-grid').addEventListener('click', event => {
    const button = event.target.closest('[data-part]');
    if (button && !button.disabled) changePart(button.dataset.part, button.dataset.value);
  });
  $('#randomize').addEventListener('click', randomize);
  $('#undo').addEventListener('click', () => restoreHistory(history, future));
  $('#redo').addEventListener('click', () => restoreHistory(future, history));
  $('#reset').addEventListener('click', () => {
    const before = snapshot();
    if (before === JSON.stringify(initialState)) return;
    commit(() => {
      state = structuredClone(initialState);
      state.selectedCategory = state.selectedCategory ?? 'hair';
    });
    state.selectedPreset = 'moon-elf';
    render();
    showToast('已恢复月林精灵，可立即开始编辑。');
  });
  $('#presets-toggle').addEventListener('click', () => {
    const section = $('#presets-section');
    section.hidden = !section.hidden;
    $('#presets-toggle').setAttribute('aria-expanded', String(!section.hidden));
  });
  $('#lock-part').addEventListener('click', () => {
    const key = state.selectedPart;
    if (!key || state.selectedCategory === 'palette') return;
    commit(() => { state.locked[key] = !state.locked[key]; });
  });
  $('#background-color').addEventListener('change', event => {
    commit(() => {
      state.config.background.color = event.target.value;
    });
    state.config.background.mode = 'solid';
    saveToLocal();
  });
  $('#color-controls').addEventListener('click', event => {
    const swatch = event.target.closest('[data-color-group]');
    if (swatch) {
      commit(() => { state.config.colors[swatch.dataset.colorGroup] = swatch.dataset.color; });
      const input = $('#color-' + swatch.dataset.colorGroup);
      if (input) input.value = swatch.dataset.color;
    }
  });
  $('#color-controls').addEventListener('change', event => {
    if (event.target.matches('.swatch-input')) {
      const field = paletteFields.find(item => item.id === event.target.id.slice(6));
      if (field) commit(() => { state.config.colors[field.id] = event.target.value; });
    }
  });
  $('#transparent-background').addEventListener('change', event => {
    commit(() => { state.config.background.mode = event.target.checked ? 'transparent' : 'solid'; });
    if (event.target.checked) showToast('已启用透明背景；只影响导出的 PNG 和 SVG。');
  });
  $('#palette-reset').addEventListener('click', () => {
    commit(() => { state.config.colors = structuredClone(
      presets.find(item => item.id === state.selectedPreset)?.config.colors ?? initialState.config.colors,
    ); });
    showToast('已恢复角色预设的推荐配色。');
  });
  $('#theme-choices').addEventListener('click', event => {
    const button = event.target.closest('[data-theme]');
    const theme = colorThemes.find(item => item.id === button?.dataset.theme);
    if (theme) applyColorTheme(theme);
  });
  $('#random-colors').addEventListener('click', () => {
    randomizeColors();
    showToast('新色调已经搭好，瞳色、发色和衣领保持协调。');
  });
  $('#export-png').addEventListener('click', exportPng);
  $('#export-svg').addEventListener('click', () => {
    download(fileSlug() + '.svg', renderAvatar(state.config), 'image/svg+xml;charset=utf-8');
    showToast('可无损缩放 SVG 矢量头像已下载。');
  });
  $('#copy-config').addEventListener('click', copyConfig);
  document.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    if (event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) restoreHistory(future, history);
      else restoreHistory(history, future);
    }
    if (event.key.toLowerCase() === 'y') {
      event.preventDefault();
      restoreHistory(future, history);
    }
  });
}

function restoreSession() {
  try {
    const saved = JSON.parse(localStorage.getItem('huimian:design:v1') || 'null');
    if (!saved?.config || saved.config.schemaVersion !== 1) return structuredClone(initialState);
    const savedConfig = normalize(saved.config);
    if (!presets.some(item => item.id === saved.selectedPreset)) saved.selectedPreset = null;
    return {
      config: savedConfig,
      paletteOverrides: saved.paletteOverrides || {},
      locked: saved.locked || {},
      selectedCategory: categories.some(category => category.id === saved.selectedCategory) ? saved.selectedCategory : 'hair',
      selectedPart: saved.selectedPart || 'hair',
      selectedPreset: saved.selectedPreset,
    };
  } catch {
    return structuredClone(initialState);
  }
}

state = restoreSession();
bindEvents();
renderEverything();
