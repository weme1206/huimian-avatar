# 接入指南

绘面的核心生成器不依赖 React、第三方依赖、网络或服务器框架。可以部署为独立工作台、直接嵌入自家网页、从 React/Vue/Svelte 调用，或在前后端按需自建渲染。

在根目录运行 `npm run dev` 后访问 <http://127.0.0.1:4173/>。如果默认端口被占用，使用 `npm run dev -- --port=4180`。需要局域网或容器外访问时，可在启动前设置 `HOST=0.0.0.0`。工作台打开后只请求本项目文件，自动草稿只保存在当前浏览器。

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

把项目放在自己的网站上，使用 iframe 引用：

```html
<iframe
  src="/huimian/"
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

既有前端代码也可以直接调用 `renderAvatar(config)` 返回完整、自包含、可缩放的 SVG 字符串，再用 Blob、图片、文档或画布 API 展示或保存。透明背景时设置 `config.background.mode = "transparent"`。如果要从画布生成透明 PNG，不要在绘制前填充底色。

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

- 完整参数、选项 ID、五官兼容范围及 11 套预设在 `src/catalog.js`。
- 单纯头像合成和 Web Component 在 `src/avatar.js` 与 `src/embed.js`。
- 更新开发者预览卡片或其他文字资料后，可以同时读取 `renderAvatar` 而不是重复手画头像。
- 预设和固定人物草稿不要自动变成用户数据；团队可实现自己的角色账号、数据库和 CDN。
- 外部托管项目时按所在网站的实际来源配置 iframe、Content Security Policy、字体和 Blob URL 权限。

当前配置没有头像部件原始图像 URI，防止 HTML、SVG 或用户提供的地址进入头像渲染。存储选项 ID 比存储显示文字稳定；推荐 JSON 中的 `schemaVersion` 和 `assetVersion` 由接入应用用以保存与迁移。

头像取景器和开发者内部接口的主题背景分开：`config.background.color` 是透明关闭时的导出背景；工作台画布自动用该颜色做展示。启用透明背景导出后，画布仍保留可选择的预览背景，因此可同时预览和下载真正透明的 SVG/PNG。

## 开发与验证

安装 Node.js 后，在项目根目录运行 `npm run dev`，访问 `http://127.0.0.1:4173/`；运行 `npm test` 检查种族兼容规则、预设、色板与矢量输出。项目不需要额外安装依赖。
