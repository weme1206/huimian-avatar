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

const character = normalize({
  ...presets.find(item => item.id === 'catgirl').config,
  collar: 'medic',
  eyewear: 'thin',
  background: { mode: 'transparent' },
});
character.colors.cloth = '#4b7f89';

document.querySelector('#avatar').src =
  'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(renderAvatar(character));
const selfContainedSvg = renderAvatar(character);
```

既有前端代码也可以直接调用 `renderAvatar(config)` 返回自包含 SVG，再用 Blob、图片或画布展示或保存。透明背景时设置 `config.background.mode = "transparent"`。

直接把 SVG 标记插到页面 DOM 时，每个实例可以传入不同的 `idPrefix`，例如 `renderAvatar(character, { idPrefix: 'player-a' })`。用图片元素、文件或 Web Component 展示时可省略此前缀。

## 标签与随机生成

`partTags(field, value)` 返回单个选项的专属和通用标签，`availableTags(field)` 列出可筛选的标签，`avatarTags(config)` 汇总头像配置的标签。选择性别、种族、年龄时，每个选项各有一个专属标签。

```js
import { generateRandomAvatar } from './src/random.js';
import { avatarTags, partTags } from './src/part-tags.js';
import { tagAffinity } from './src/tag-vectors.js';

const { config, issues } = generateRandomAvatar({
  presentation: { value: '男' },
  rig: { include: ['人族'] },
  hair: { exclude: ['短发'] },
  hairColor: { exclude: ['浅色'] },
  collar: { include: ['少女', '昂贵'], exclude: ['古风'] },
  eyewear: { value: '无' },
  eyes: { include: ['大'] },
  irisColor: { value: '#569CD6' },
  general: { include: ['常规'] },
}, { affinity: 70 });

if (config) console.log(avatarTags(config).general);
else console.warn(issues);
console.log(partTags('hairColor', '#D2D7EE').specific); // 含「白色」「浅色」
console.log(tagAffinity('少女', { field: 'beard', tag: '无' }));
```

`include` 要求全部命中，`exclude` 排除命中任一标签的选项，`value` 接受选项 ID、显示名称或六位 HEX。整张头像的通用标签取自各项配置，含「奇异」时归为奇异，其余归为常规。条件无解时返回 `config: null` 和原因。也可用 `inspectRandomConstraints()` 单独检查可用种族并获取原因。

`affinity` 默认为 0，范围为 −100 到 +100。任何档位都按批次生成：先确定性别和种族，再依次抽取年龄／脸型／耳型、五官、发型与衣领、饰品、配色；每一批都会把已选结果作为新的向量参照。0 表示每批等概率；正值偏向相关选项，负值偏向相反选项，幅度越接近 100 偏向越明显。以 `include` 标签建立初始参照，生成结果仍须符合命中、排除与指定值。`generateRandomAvatar()` 可直接完全随机，第二个参数可传 `{ affinity, random }` 或原有的随机函数。

`affinityDimensions` 给出维度和权重，`tagVector()` 和 `partVector()` 读取对应向量，`tagAffinity()` 用加权余弦相似度返回 −100 到 +100。生成时先合并命中标签的归一化向量。设候选向量与其相似度为 `s`（−1 到 +1），滑杆的相对值为 `t = affinity / 100`，方向分为 `m = sign(t) * s`。基础概率权重为 `exp(abs(t) * (8*m - 32*max(0, -m)^4))`，风格方向严重不符时下降更快。多项全局命中时，抽签还考虑后续相容搭配，降低最后一件被迫承担所有标签的概率。

默认向量由 124 套角色预设和 30 组局部搭配共同校准。程序根据同一搭配中的其他部件估计风格关联，并参考对应部件类别的平均特征。出现次数较少的选项更多依赖原有标签。性别、年龄、肤色和大小、颜色等固有特征由选项自身的标签给定。

添加预设或在 `src/affinity-outfits.js` 加入局部搭配后，程序加载时会自动重新校准。只需要局部关联打分的开发者也可以调用 `createAffinityModel(samples)`。每条样本包含题材 `group`、通用标签数组 `traits` 和部件及颜色映射 `choices`。例如 `{ group: 'tech', traits: ['潜水', '海洋'], choices: { collar: 'scuba', backwear: 'fins', irisColor: '#54c6a2' } }`。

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

- 完整参数、选项 ID 和五官兼容范围在 `src/catalog.js`。用 `partOptions('eyes', 'alien')` 读取当前种族可选部件，用 `searchPresets({ query: '医生', group: 'daily' })` 按身份或题材查找预设。
- 眼镜和面具保存到 `eyewear`，翼饰保存到 `backwear`。两项可与任意种族的衣领组合。读取已有的 v1 配置时会自动补齐缺项。「妖族」仍使用原来的 `yokai` ID。
- 单纯头像合成和 Web Component 在 `src/avatar.js` 与 `src/embed.js`。
- 更新开发者预览卡片或其他文字资料后，可以同时读取 `renderAvatar` 而不是重复手画头像。
- 预设和固定人物草稿不要自动变成用户数据；团队可实现自己的角色账号、数据库和 CDN。
- 外部托管项目时按所在网站的实际来源配置 iframe、Content Security Policy、字体和 Blob URL 权限。

请保存 `schemaVersion` 和部件 ID。读取旧配置时，`normalize(config)` 按当前种族的选项修正不兼容部件。透明模式下预览显示棋盘格，SVG 和 PNG 保留透明像素。

## 开发与验证

在项目根目录运行 `npm test` 可检查种族兼容规则、预设、色板与矢量输出。项目无需额外安装依赖。
