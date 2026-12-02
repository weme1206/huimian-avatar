# 绘面 · 二次元角色工坊

从眼睛神情到发色服饰，亲手拼出独一无二的动漫角色。**绘面**可以独立使用，也可以用零依赖组件嵌入其他网页和软件。
## 立即试用

安装 Node.js 20 或更新版本。Windows 下双击 [start-4180.bat](start-4180.bat)，也可以在项目根目录运行以下命令。

```bash
npm run dev
```

访问 [本地工作台](http://127.0.0.1:4180/)。如需临时更换端口，可运行 `npm run dev -- --port=4181`。启动和使用均无需登录、后端或安装额外包。角色图形完全矢量化，可离线生成。

## 已实现

- **13 套角色预设。** 默认角色「星庭见习生」采用蓝紫色长辫、宝石礼帽和刺绣礼服。另有少女、精灵、魔女、老巫婆、骑士、古武老者、修士、老爷爷、骷髅、魔物、妖怪和霜羽术士。
- **部件可以独立组合。** 6 种脸型、13 个发型选项、11 种眼部选项、12 种衣领，以及眉、鼻、嘴、耳、胡须、面纹和饰品。骷髅使用适配的眼窝、鼻腔和齿列。预览和部件图卡使用同一套原画。
- **配色和透明背景。** 分别调整肤色、发色、瞳色、服装和饰品。可使用自定义 HEX 颜色、6 套主题和独立背景色。透明模式在画布上显示棋盘格，导出保留透明像素。
- **完整创作体验：** 本地自动存档、随机角色、部件锁定、撤销重做和快捷键、角色 JSON 配置、1024 像素 PNG 和可无限放大的 SVG 导出。
- **可集成可扩展：** 不依赖 UI 框架的头像生成器、原生 `<huimian-avatar>` Web Component、独立 JSON 配置和返回独立 SVG 的接口。无需依赖的本地演示服务器，便于后续加入 React、Vue、移动应用和新部件。

## 接入其他网页与软件

最简单的方式是把工作台部署到你的网站，再用 iframe 嵌入。常见框架和软件也可以直接调用同一生成函数：

```js
import { renderAvatar } from './src/avatar.js';
import { presets } from './src/catalog.js';

const config = structuredClone(presets[0].config);
config.colors.hair = '#ca88dc';
const svg = renderAvatar(config); // 自包含的完整 SVG 字符串
```

集成代码已提供通用 `<huimian-avatar>` Web Component，同样可用于 React、Vue、Svelte、Angular、桌面端 WebView 及游戏项目。配置支持直接序列化成 JSON，便于存入应用自己的数据库。

可直接转给其他开发者的示例、尺寸建议与跨框架接入说明，见 [接入指南](docs/embedding.md)。产品与互动设计、部件对齐规范和经过核验的开源参考，可分别参阅 [产品设计](design/product.md)、[合成规范](design/composition.md) 和 [参考项目](design/references.md)。

## 测试

```bash
npm test
```

## 许可与素材

工作台的头像使用原创矢量部件，可在本地实时组合和导出。按说明添加新部件和记录素材来源。 [对齐和遮挡规范](design/composition.md)
