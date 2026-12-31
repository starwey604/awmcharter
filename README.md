# AWMCharter

**Advanced Wheel Music-Game Charter**

又一个带先进功能的轮式音游制谱器，为所有人打造。

<p>
  <a href="https://awmc.cafe"><strong>产品官网 (awmc.cafe)</strong></a> ·
  <a href="https://github.com/starwey604/awmcharter/releases"><strong>下载与更新日志 (Releases)</strong></a> ·
  <a href="https://github.com/starwey604/libwmc"><strong>核心谱面库 (libwmc)</strong></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/media/showcase/circle-desktop.webp" />
  <source media="(prefers-color-scheme: light)" srcset="public/media/showcase/magical-desktop.webp" />
  <img alt="AWMCharter 桌面端双栏编辑界面" src="public/media/showcase/circle-desktop.webp" />
</picture>

## 获取与交流

- **稳定版下载**：前往官网 **[awmc.cafe](https://awmc.cafe)** 获取 Windows、Linux、Mac 与 Android 最新稳定版安装包及校验清单
- **测试版与历史版本**：前往本仓库 **[GitHub Releases](https://github.com/starwey604/awmcharter/releases)**（同时提供稳定版备用下载）
- **社区交流与反馈**：QQ 交流群 `1141885015`（AWMCharter交流群），或通过软件内置功能反馈问题

## 项目特性

### 跨平台 · 移动端优先

- 原生支持 **Windows、Linux 与 Android**，分别针对**桌面双栏、平板分屏与手机竖屏**设计交互布局
- 在电脑前用键鼠与代码精细打磨，外出时掏出手机竖屏也能顺手写上几小节
- 内置 **Circle（暗色）** 与 **Magical（亮色）** 双主题视觉风格

### 把繁琐的环节，交给顺手的工具

- **盘面直编**：直接在圆盘上点选创建音符、拖拽调整位置、可视化调整长按与滑条时值，并在多条滑条路径候选中一键定稿；图形操作与谱面代码实时双向同步
- **智能采音与测速**：支持整曲或局部选段的自动测速与手动打拍测速；内置本地离线运行的端侧音频分析模型，可一键辅助采音，也支持手打录制配合声学智能吸附自动校准细微早晚偏移
- **毫秒级音画对轨**：音轨波形支持无级缩放，拖动拍线或以 ±1 ms 步进精细微调首拍偏移；提供音轨与 PV 视频双轨对齐视图与拖动即时试听

### 即写即玩

- 写谱与试玩共享同一条时间轴，无需导出文件或反复切换软件
- 在任意小节点击试玩即可带预备拍原地开打，打完或暂停后一键回到原编辑光标继续微调
- 围绕实机手感细致打磨键鼠与多点触控判定，让「看起来合理」与「打起来顺手」同步完成

### 零门槛起步，也保留专业工作流

- 内置从基础谱面语法到各项工具的交互式指引，并自带示例曲目，打开软件即可边看边练
- 提供实时语法错误定位、无理配置检查与本地预览视频导出，纯本地运行、无需账号
- 熟悉之后可随时切回纯文本编辑器、自定义快捷键与 `.wmc` 扩展工作流，自由掌控每一处细节

## 开源许可与开源计划

AWMCharter 客户端主程序目前**不开源**，以免费闭源形式分发（具体条款与隐私说明请参见软件内《用户许可协议与隐私政策》）。本仓库作为项目对外开放的入口，负责维护 [awmc.cafe](https://awmc.cafe) 官网静态站点、公开版本发布（Releases）。

与此同时，我们将项目中具有通用价值的核心底层能力抽离为独立项目逐步开源，希望能为轮式音游创作工具生态贡献一份力量：

### 已开源

- **[libwmc](https://github.com/starwey604/libwmc)**（`LGPL-3.0`）
  独立实现的跨平台轮式音游谱面核心库，运行时无第三方依赖，提供 C++20 接口及 C / C# / WebAssembly 绑定，涵盖 Simai 与 `.wmc` 谱面解析、多方言与 MA2 互转、小节结构编辑、实时判定与演出求值、谱面分析及命令行工具 `wmc-cli`。

### 筹备中

- **AWPicker**（*Advanced Wheel Picker*，内部模型系列 `AWP`）
  AWMCharter 内置的轻量级端侧自动采音与节拍分析模型（基于 `ncnn` 本地推理），用于全曲节拍/小节线估计、条件化谱面骨架辅助采音以及手打录制的声学智能吸附。待整理推理接口与模型权重说明后开源发布。

> 本软件所使用的第三方开源组件与字体（包括但不限于 FFmpeg、SDL3、RmlUi、ThorVG、ncnn 等）各自遵循其原始许可证，完整声明与许可文本随发行包附带于 `licenses/` 目录及软件「关于」页面中。

## 鸣谢（排名不分先后）

AWMCharter 的诞生离不开轮式音游社区多年来积累的丰厚成果。衷心感谢以下开源项目、工具生态与格式规范的作者与贡献者们——正是各位前辈的长期探索与实践，为我们带来了宝贵的启发，也奠定了社区所熟悉的谱面语法与创作习惯。

在开发过程中，我们怀着学习与致敬的心态，通过体验和观察各项目在实际使用中的表现，以独立实现的方式在 AWMCharter 中复刻并兼容了部分谱面语法、判定手感与视觉呈现，希望让熟悉既有社区工具的创作者能够自然、顺滑地上手。如在兼容表现、项目署名或引用说明上有任何疏漏之处，欢迎随时向我们反馈指正。

- **[AstroDX](https://github.com/2394425147/astrodx)** — 移动端轮式音游体验与交互标杆
- **[Majdata 项目](https://github.com/TeamMajdata)**（MajdataEdit / MajdataView / MajdataPlay 等）— 社区核心的制谱、预览与游玩生态
- **Simai 语法** — 社区广泛通用的轮式音游谱面记谱格式
- **[MajdataViewX](https://github.com/re-poem/MajdataViewX)** — 面向现代谱面特性的社区增强预览分支
- **[MajdataViewAlpha](https://github.com/Jian04/MajdataViewAlpha)** — 探索丰富演出与扩展能力的谱面预览器
- **[MuConvert](https://github.com/MuNET-OSS/MuConvert)** / **[MuConvert-Alpha](https://github.com/SaltNya/MuConvert-Alpha)** — 多功能音游谱面格式转换工具
- **MaiConvert**（[MaiConverter](https://github.com/donmai-me/MaiConverter) / [MaichartConverter](https://github.com/Neskol/MaichartConverter) 等）— 社区谱面格式解析与转换工具
- **[MaiMuriDX](https://github.com/Minepig/MaiMuriDX)** — 轮式音游谱面无理配置检测工具

---

## 免责声明

AWMCharter 为独立开发的第三方轮式音游谱面创作工具，与任何商业音乐游戏及其开发商、发行商或运营方均不存在隶属、合作、赞助或官方授权关系。本仓库与软件发行包均不包含任何未经授权的商业音乐、商业谱面或游戏提取素材。

<details>
<summary>关于本仓库（awmc.cafe 官网开发与部署说明）</summary>

本仓库的源码部分为 `https://awmc.cafe` 静态官网（React 19 + TypeScript + Vite 8 + TanStack Router），通过 Cloudflare Workers Static Assets 部署。客户端版本发布与下载清单（`https://download.awmc.cafe/latest.json`）由独立发版管线维护，发版无需重部署官网。

```sh
# 需要 Node.js 24 与 npm
npm ci
npm run dev          # 本地开发
npm run check        # Vitest 单测 + TypeScript 类型检查 + 生产构建
npm run preview      # 预览 dist/
npm run deploy:check # 校验 Cloudflare Workers 打包
npm run deploy       # 手动部署
```

推送至 `main` 时由 `.github/workflows/deploy.yml` 自动部署（需在仓库 Secrets 配置 `CLOUDFLARE_ACCOUNT_ID` 与 `CLOUDFLARE_API_TOKEN`）。品牌加载动效组件位于 `src/motion/BrandMotion.tsx`。

</details>
