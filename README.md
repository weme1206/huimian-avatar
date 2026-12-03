# 绘面 · 二次元角色工坊

**把世界观写进一张脸。** 绘面是一套零依赖、可嵌入的二次元头像生成器：从一张中性人类脸开始，把种族、身份、五官、发型、服饰、颜色和饰品组合成完整角色。它不是随机贴图，而是带有图层语法、兼容规则、标签和多维向量的角色创作工坊。

## 先看效果

![绘面工作台](docs/assets/workbench.png)

![30 个代表性头像](docs/assets/representative-grid.png)

> 展示墙由项目自己的 SVG 预设生成，5 列 × 6 行，共 30 个代表性角色。预览与导出使用同一套原画，不依赖外部图片或在线服务。

## 亮点

- **角色范围广**：人类、精灵、魔女、骑士、老者、骷髅、魔物、妖族、兽人、神族、机械和外星人；猫娘、狐娘、狼女、龙女、天使、国王、科学家、医生、机器人、独眼、三眼等身份都能组合。
- **组合有秩序**：固定图层顺序和兼容范围让帽子只遮挡实际覆盖的头发区域，特殊种族拥有适配的眼窝、鼻腔、齿列和遮挡规则。
- **眼睛与颜色可调**：大眼、窄眼、异形眼、复眼、瞳色 HEX、发色、肤色、服装和饰品颜色均可独立调整。
- **随机不是盲抽**：支持完全随机、按命中标签、按排除标签、指定具体配置和颜色；关联度 -100 到 +100 会让后续部件参考已经选出的性别、种族与身份。
- **适合接入**：零依赖 SVG 函数、原生 Web Component、可序列化 JSON 配置，适用于网页、React/Vue/Svelte、桌面 WebView 和游戏工具链。

## 快速开始

需要 Node.js 20+。Windows 可双击 [start-4180.bat](start-4180.bat)，或在项目根目录运行：

```bash
npm run dev
```

然后打开 <http://127.0.0.1:4180/>。项目不需要登录、数据库、API Key 或额外依赖。

常用命令：

```bash
npm test                  # 运行测试
npm run public-assets     # 重新生成 30 头像展示墙
```

## 调用与嵌入

```js
import { renderAvatar } from './src/avatar.js';
import { presets } from './src/catalog.js';

const character = structuredClone(
  presets.find(item => item.id === 'catgirl').config,
);
character.colors.hair = '#ca88dc';
const svg = renderAvatar(character);
```

已有网页也可以直接放入：

```html
<huimian-avatar id="profile" size="96px"></huimian-avatar>
<script type="module">
  import { defineHuimianAvatar } from './src/embed.js';
  import { presets } from './src/catalog.js';
  defineHuimianAvatar();
  document.querySelector('#profile').config = structuredClone(presets[0].config);
</script>
```

完整的 iframe、Web Component、React/Vue/Svelte 和随机约束示例见 [接入指南](docs/embedding.md)。

## 项目结构

```text
src/       渲染器、目录、标签、向量、随机生成和 Web Component
design/    工作台界面、产品说明和合成规范
test/      Node 原生测试
docs/      接入指南、项目报告和公开展示资产
scripts/   本地服务器与公开资产生成器
```

深入了解设计取舍和扩展方法：[项目报告](docs/project-report.md) · [合成规范](design/composition.md) · [贡献指南](CONTRIBUTING.md)

## 隐私与许可

本仓库不包含个人路径、聊天截图、浏览器草稿、访问令牌或用户提供的参考图。请继续遵循 [安全与隐私说明](SECURITY.md)。项目以 [MIT License](LICENSE) 发布。
