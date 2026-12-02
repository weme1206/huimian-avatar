# 绘面 · 二次元角色工坊

从眼睛神情到发色服饰，亲手拼出独一无二的动漫角色。**绘面**可以独立使用，也可以用零依赖组件嵌入其他网页和软件。
## 立即试用

安装 [Node.js 20 或更新版本](https://nodejs.org/)，在项目根目录运行：

```bash
npm run dev
```

访问 <http://127.0.0.1:4173/>。启动和使用均无需登录、后端或安装额外包。端口被占用时使用 `npm run dev -- --port=4180`。界面中文字体本地回退，角色图形完全矢量化、不依赖网络。

## 已实现

- **丰富的人物类别：** 11 套可编辑的少女、精灵、魔女、老巫婆、骑士、古武老者、修士、老爷爷、骷髅、魔物和妖怪预设。
- **完整的自由搭配：** 七类分页，分别选择人物身份、性别与年龄、6 种脸型、耳型、10 款发型、7 款眼形、6 款眉形、鼻嘴、胡须、耳饰、发饰、面纹和 10 款衣领。骷髅和妖怪使用各自适配的眼睛及部件。
- **随心换颜色：** 5 个分类、45 种预设色卡、6 套协调主题以及原生 HEX 取色。分别调肤色、发色、瞳色、衣服和饰品色；自定义画布背景，也可导出真正透明背景。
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

首次实现的工作台和头像素材为本项目原创矢量图，无外部模型、在线图片或第三方运行时依赖。创建新部件请遵循 [对齐和遮挡规范](design/composition.md)，并为新增素材注明来源。
