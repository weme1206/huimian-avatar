import { colorThemes, looks, palettes, partOptions, presets, rigDefaults } from './catalog.js';
import { normalize, renderAvatar } from './avatar.js';
import { randomAvatar } from './random.js';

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

const partNames = {
  presentation: '性别', rig: '种族', age: '年龄', face: '脸型', ears: '耳型', hair: '发型',
  brows: '眉毛', eyes: '眼形', nose: '鼻子', mouth: '嘴型', markings: '面纹',
  headwear: '发饰', earrings: '耳环', beard: '胡须', collar: '衣领',
};
const partGlyphs = { presentation: '✳', rig: '◉', age: '⌁', face: '◒', ears: '❧', hair: '∿', brows: '⌒', eyes: '◉', nose: '⌁', mouth: '⌣', markings: '✳', headwear: '✧', earrings: '◌', beard: '〰', collar: '⌑' };

function escapeText(input) {
  return String(input).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function svgData(markup) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup);
}

const startingConfig = normalize(presets[0].config);
const initialState = {
  config: structuredClone(startingConfig),
  locked: {},
  selectedCategory: 'hair',
  selectedPart: 'hair',
  selectedPreset: presets[0].id,
};

let state;
let history = [];
let future = [];
let toastTimer;

function snapshot() {
  return JSON.stringify({
    config: state.config,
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
  const rig = looks.rig[config.rig] ?? '角色';
  const identity = config.rig === 'skull' ? [rig] : [rig, looks.age[config.age], looks.presentation[config.presentation]];
  return { preset: presets.find(item => item.id === state.selectedPreset), line: identity.join(' · ') };
}

function refresh() {
  const config = state.config;
  const person = describe(config);
  const preset = person.preset;
  const name = preset?.name ?? '我的原创角色';
  $('#portrait').src = svgData(renderAvatar({ ...config, name }));
  $('#portrait').alt = name + '的' + person.line + '头像预览';
  $('#character-name').textContent = name;
  $('#character-subtitle').textContent = person.line;
  $('#artboard').dataset.background = config.background.mode;
  $('#scene-note').textContent = config.background.mode === 'transparent' ? '透明背景' : '512 × 512';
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
  $('#preset-count').textContent = presets.length + ' 位';
  $('#preset-list').innerHTML = presets.map(preset =>
    '<button type="button" class="preset-card" data-preset="' + escapeText(preset.id) + '" aria-pressed="false" title="' + escapeText(preset.name + ' · ' + preset.subtitle) + '">' +
    '<img class="preset-avatar" alt="" width="45" height="45" decoding="async" src="' +
    svgData(renderAvatar(preset.config, { frame: 'face' })) + '"><span class="preset-text"><strong>' +
    escapeText(preset.name) + '</strong><small>' + escapeText(preset.subtitle) + '</small></span></button>',
  ).join('');
}

function renderTabs() {
  const current = categories.find(category => category.id === state.selectedCategory) ?? categories[1];
  $('#category-tabs').innerHTML = categories.map(category =>
    '<button type="button" role="tab" class="category-tab' + (category.id === current.id ? ' active' : '') +
    '" id="tab-' + category.id + '" aria-selected="' + String(category.id === current.id) +
    '" aria-controls="appearance" tabindex="' + (category.id === current.id ? '0' : '-1') +
    '" data-category="' + category.id + '">' + escapeText(category.label) + '</button>',
  ).join('');
  $('#appearance').setAttribute('aria-labelledby', 'tab-' + current.id);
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

const optionFrames = {
  face: 'face', eyes: 'eyes', brows: 'eyes', nose: 'nose', mouth: 'mouth',
  headwear: 'hat', beard: 'beard', collar: 'collar', markings: 'face',
};

function artThumbnail(part, item, config) {
  let preview = { ...config, [part]: item };
  let frame = optionFrames[part] ?? 'head';
  if (part === 'rig') {
    preview = presets.find(preset => preset.id === rigDefaults[item]).config;
  } else if (part === 'hair') {
    preview.headwear = 'none';
  } else if (['face', 'eyes', 'brows', 'nose', 'mouth', 'ears', 'earrings', 'markings'].includes(part)) {
    preview.headwear = 'none';
    preview.hair = config.rig === 'skull' ? 'bald' : 'recede';
    if (part === 'mouth') preview.beard = 'none';
    if (part === 'earrings') frame = config.ears === 'fox' ? 'foxEar' : 'ear';
  } else if (part === 'collar') {
    preview.hair = 'bald';
    preview.headwear = preview.beard = 'none';
  }
  const svg = renderAvatar(preview, { frame });
  return '<span class="option-thumb" aria-hidden="true"><img class="option-art" alt="" width="92" height="62" decoding="async" src="' +
    svgData(svg) + '"></span>';
}

function renderAppearance() {
  const category = categories.find(item => item.id === state.selectedCategory);
  const selectedPart = state.selectedPart;
  $('#part-heading').textContent = partNames[selectedPart] ? '挑选' + partNames[selectedPart] : (category?.heading ?? '');
  $('#part-hint').textContent = selectedPart === 'earrings'
    ? '长发或帽子可能盖住一侧耳饰。'
    : category?.hint ?? '';
  const grid = $('#option-grid');
  if (!category?.parts.length) {
    grid.innerHTML = '<span class="empty-options">切换上方色板，或拖动取色器输入任意 HEX 色号。</span>';
    $('#lock-part').setAttribute('aria-pressed', 'false');
    return;
  }

  const part = selectedPart;
  const scroll = grid.dataset.part === part ? grid.scrollTop : 0;
  grid.innerHTML = Object.entries(partOptions(part, state.config.rig)).map(([id, title]) => {
    return '<button type="button" class="option-card" data-part="' + escapeText(part) + '" data-value="' + escapeText(id) +
      '" aria-pressed="' + String(id === state.config[part]) + '" aria-label="' + escapeText(title) + '">' +
      artThumbnail(part, id, state.config) +
      '<span class="option-name">' + escapeText(title) + '</span>' +
      '<span class="option-badge">' + icons.check + '</span></button>';
  }).join('');
  grid.dataset.part = part;
  grid.scrollTop = scroll;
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

function commit(change, { keepPreset = false } = {}) {
  history.push(snapshot());
  if (history.length > 40) history.shift();
  future = [];
  change();
  if (!keepPreset && state.selectedPreset) {
    const preset = presets.find(item => item.id === state.selectedPreset);
    if (JSON.stringify(normalize(preset.config)) !== JSON.stringify(normalize(state.config))) {
      state.selectedPreset = null;
    }
  }
  render();
}

function applyPreset(preset) {
  commit(() => {
    state.config = normalize(preset.config);
    state.selectedPreset = preset.id;
    state.locked = {};
  }, { keepPreset: true });
}

function changePart(part, value) {
  const available = partOptions(part, state.config.rig);
  if (!Object.hasOwn(available, value)) return;
  if (state.config[part] === value) return;
  commit(() => {
    if (part !== 'rig') {
      state.config[part] = value;
      return;
    }
    const previous = state.config;
    const nextBase = presets.find(preset => preset.id === rigDefaults[value]).config;
    const next = { ...previous, rig: value };
    state.locked = { ...state.locked };
    const shapeChanges = value === 'skull' || previous.rig === 'skull';
    if (shapeChanges) {
      for (const key of ['presentation', 'age', 'face', 'hair', 'brows', 'eyes', 'nose', 'mouth', 'beard', 'earrings', 'headwear', 'markings']) {
        next[key] = nextBase[key];
      }
      next.colors = { ...next.colors, skin: nextBase.colors.skin };
    }
    next.ears = nextBase.ears;
    if (value === 'demon') {
      next.headwear = nextBase.headwear;
      next.colors = { ...next.colors, skin: nextBase.colors.skin };
    }
    state.config = normalize(next);
    state.selectedPreset = null;
    for (const key of Object.keys(state.locked)) {
      if (previous[key] !== state.config[key]) delete state.locked[key];
    }
  });
  if (part === 'rig') showToast('已切换到' + looks.rig[value] + '底模。');
}

function render() {
  refresh();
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
  const next = randomAvatar(state.config, state.locked);
  commit(() => {
    state.config = next;
    state.selectedPreset = null;
  });
  showToast('已生成新的角色搭配。');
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
    $('#part-tabs [aria-pressed="true"]')?.focus({ preventScroll: true });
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
    if (!button) return;
    changePart(button.dataset.part, button.dataset.value);
    $('#option-grid [aria-pressed="true"]')?.focus({ preventScroll: true });
  });
  $('#randomize').addEventListener('click', randomize);
  $('#undo').addEventListener('click', () => restoreHistory(history, future));
  $('#redo').addEventListener('click', () => restoreHistory(future, history));
  $('#reset').addEventListener('click', () => {
    const before = snapshot();
    if (before === JSON.stringify(initialState)) return;
    commit(() => { state = structuredClone(initialState); }, { keepPreset: true });
    showToast('已恢复' + presets[0].name + '。');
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
      state.config.background.mode = 'solid';
    });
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
    if (event.target.checked) showToast('预览和导出均已使用透明背景。');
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
