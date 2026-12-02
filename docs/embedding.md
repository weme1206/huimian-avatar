# 接入指南

绘面的核心生成器不依赖 React、第三方依赖、网络或服务器框架。可以部署为独立工作台、直接嵌入自家网页、从 React/Vue/Svelte 调用，或在前后端按需自建渲染。

在根目录运行 `npm run dev` 或双击 Windows 启动脚本，打开本地工作台。其他端口可用 `npm run dev -- --port=4181`。自动草稿只保存在当前浏览器。 [本地工作台](http://127.0.0.1:4180/) · [Windows 启动脚本](../start-4180.bat)

## 零依赖 Web Component

```html
<huimian-avatar id="avatar" size="88px" alt="自定义二次元头像"></huimian-avatar>
<script type="module">
  import { defineHuimianAvatar } from '/src/embed.js';
  import { presets } from '/src/catalog.js';

  defineHuimianAvatar();
  document.querySelector('#avatar').config = structuredClone(presets[0].config);
</script>
```

组件注册一次后即可反复更新角色，发出可监听的 `huimian:change` 事件，并支持直接取得 SVG 字符串。组件所用头像不引用外部图片、字体或网络资源。宿主网页请通过 HTTPS 或本地服务托管 JS 模块。

## 最短接入：将头像工坊嵌入已有网页

把项目目录放到网站的 `/huimian/`，使用 iframe 引用工作台入口。

```html
<iframe
  src="/huimian/design/index.html"
  title="二次元头像创作工坊"
  loading="lazy"
  style="width:100%;min-height:900px;border:0;border-radius:16px"
></iframe>
```

工作台为本地存档，不使用登录和外部图床。首版 iframe 内的实时事件不自动穿透跨域边界；如需和宿主网页同步，后续版本提供受校验的 `postMessage` 协议。

## 同项目集成：从角色配置渲染头像

```js
import { renderAvatar, normalize } from './src/avatar.js';
import { presets } from './src/catalog.js';

const character = structuredClone(
  presets.find(item => item.id === 'moon-elf').config,
);
character.colors.hair = '#ca88dc';

document.querySelector('#avatar').src =
  'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(renderAvatar(character));
const selfContainedSvg = renderAvatar(character);
```

既有前端代码也可以直接调用 `renderAvatar(config)` 返回自包含 SVG，再用 Blob、图片或画布展示或保存。透明背景时设置 `config.background.mode = "transparent"`。

直接把 SVG 标记插到页面 DOM 时，每个实例可以传入不同的 `idPrefix`，例如 `renderAvatar(character, { idPrefix: 'player-a' })`。用图片元素、文件或 Web Component 展示时可省略此前缀。

## Web Component：与 UI 框架无关

以浏览器可访问的模块路径 `/huimian/src/embed.js` 为例：

```html
<huimian-avatar id="profile-photo" size="88px" alt="月林精灵头像"></huimian-avatar>
<script type="module">
  import { defineHuimianAvatar } from '/huimian/src/embed.js';
  import { presets } from '/huimian/src/catalog.js';

  defineHuimianAvatar();
  const avatar = document.querySelector('#profile-photo');
  avatar.config = structuredClone(
    presets.find(item => item.id === 'moon-elf').config,
  );
  avatar.addEventListener('huimian:change', event => {
    console.log('头像配置更新', event.detail);
  });

  console.log(avatar.getSvg());
</script>
```

`config` 可以传对象或配置 JSON 字符串，返回自包含 SVG，独立保存配置。多个使用者可以调用 `defineHuimianAvatar()`：同一页面只注册一次。自定义标签的属性 `size` 控制组件宽度，`alt` 控制辅助技术读取的说明。

## 第三方框架

- React：`<img src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(renderAvatar(character))} alt="角色头像" />`
- Vue、Svelte、Angular、WebView：同样调用纯函数，在页面端显示返回的 SVG。
- Node.js / 游戏服务：`import { renderAvatar } from './src/avatar.js'`，生成 SVG 字符串。转换为 PNG 时可在部署环境中配备相应的 SVG 渲染器。

## 配置和发布

- 完整参数、选项 ID、五官兼容范围和角色预设在 `src/catalog.js`。
- 单纯头像合成和 Web Component 在 `src/avatar.js` 与 `src/embed.js`。
- 更新开发者预览卡片或其他文字资料后，可以同时读取 `renderAvatar` 而不是重复手画头像。
- 预设和固定人物草稿不要自动变成用户数据；团队可实现自己的角色账号、数据库和 CDN。
- 外部托管项目时按所在网站的实际来源配置 iframe、Content Security Policy、字体和 Blob URL 权限。

请保存 `schemaVersion` 和部件 ID。读取旧配置时，`normalize(config)` 按当前种族的选项修正不兼容部件。透明模式下预览显示棋盘格，SVG 和 PNG 保留透明像素。

## 开发与验证

在项目根目录运行 `npm test` 可检查种族兼容规则、预设、色板与矢量输出。项目无需额外安装依赖。
