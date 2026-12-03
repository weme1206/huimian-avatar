import { mkdir, writeFile } from 'node:fs/promises';
import { presets } from '../src/catalog.js';
import { renderAvatar } from '../src/avatar.js';

const outputDir = new URL('../docs/assets/', import.meta.url);
const representativeIds = [
  'atelier', 'spring', 'moon-elf', 'witch', 'knight',
  'sage', 'bone', 'demon', 'fox', 'catgirl',
  'foxgirl', 'wolfgirl', 'dragongirl', 'angel', 'creator',
  'princess', 'king', 'tycoon', 'magician', 'wanderer',
  'sweetie', 'lady', 'student', 'scientist', 'doctor',
  'android', 'robot', 'cyclops', 'triad', 'alien-royal',
];

const byId = new Map(presets.map(preset => [preset.id, preset]));
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

await mkdir(outputDir, { recursive: true });

const cards = representativeIds.map((id, index) => {
  const preset = byId.get(id);
  if (!preset) throw new Error('Missing representative preset: ' + id);
  return `<article class="card"><div class="avatar">${renderAvatar(preset.config, { frame: 'preview', idPrefix: 'grid-' + index })}</div><div class="name">${escapeHtml(preset.name)}</div><div class="subtitle">${escapeHtml(preset.subtitle)}</div></article>`;
});

const grid = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>绘面 · 30 个代表性头像</title>
<style>
  :root { color-scheme: dark; font-family: "Segoe UI", "Microsoft YaHei", sans-serif; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 26px; background: #111015; color: #f4eefa; }
  header { display: flex; align-items: end; justify-content: space-between; gap: 24px; margin: 0 auto 18px; max-width: 1500px; }
  h1 { margin: 0; font-size: 28px; letter-spacing: .02em; }
  p { margin: 5px 0 0; color: #baaac8; font-size: 13px; }
  .grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; max-width: 1500px; margin: auto; }
  .card { overflow: hidden; border: 1px solid #3a3043; border-radius: 12px; background: #1d1922; box-shadow: 0 12px 28px #0004; }
  .avatar { aspect-ratio: 1; background: radial-gradient(circle at 50% 30%, #40304f, #201a29 70%); }
  svg { display: block; width: 100%; height: 100%; }
  .name { padding: 9px 10px 1px; font-weight: 700; font-size: 13px; }
  .subtitle { padding: 0 10px 10px; color: #aa99b8; font-size: 11px; }
  @media (max-width: 900px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
</style></head><body>
<header><div><h1>绘面 · 30 个代表性头像</h1><p>同一套可组合 SVG 原画，覆盖日常、奇幻、宫廷、亡灵、机械与异星题材。</p></div><p>5 × 6 展示墙</p></header>
<main class="grid">${cards.join('')}</main></body></html>`;

await writeFile(new URL('representative-grid.html', outputDir), grid, 'utf8');
await writeFile(new URL('representative-grid.svg', outputDir),
  `<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1800" viewBox="0 0 1500 1800"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml">${grid.replace(/^[\s\S]*?<body>/, '').replace(/<\/body>[\s\S]*$/, '')}</div></foreignObject></svg>`,
  'utf8');
console.log('Wrote representative-grid.html and representative-grid.svg');
