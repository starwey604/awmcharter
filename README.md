# AWMCharter · Web (`awmc.cafe`)

AWMCharter 的独立产品官网与 Cloudflare R2 下载入口。基于 React 19 + TypeScript + Vite 8 + TanStack Router 构建的纯静态站点，通过 Cloudflare Workers Static Assets 部署到 `https://awmc.cafe`。

这里只维护官网静态代码与展示素材，不包含游戏源码、商业谱面或音频文件。

## 特性

- **Circle（暗色）/ Magical（亮色）双主题**：完整复刻 AWMCharter 客户端两套主题色板、切角/圆角卡框与立体按键材质，支持自动跟随系统配色与手动切换持久化。
- **无缝加载衔接动效**：页面加载期持续旋转圆盘滑条加载动画，资源就绪后以 C¹ 连续轨道平滑滚入展开为 `AWMCharter` 品牌 Logo。
- **稳定版下载**：优先读取 [R2 稳定版清单](https://download.awmc.cafe/latest.json)，展示 Windows / Linux / Android 的最新安装包、校验清单和按需加载的中文更新日志。GitHub 提供同版本备用下载、旧版和预发行版；清单不可用时回退到 GitHub 最新正式版 API，再回退到 Releases 页面。

发版由私有构建管线完成，无须提交官网代码或重部署。清单 `schema: 1`、`channel: stable`，含 `version`、`published_at`、`release_url`、`changelog`、`checksum_url` 和 `assets: [{ name, size, url }]`。文件统一放在 `installers/<version>/`，日志为 `changelog/<version>.md`。预发行只更新 `preview.json`。R2 允许来自 `https://awmc.cafe` 的跨域 GET/HEAD；本地开发如未授权来源会走 GitHub 回退。

## 开发与部署

使用 Node.js 24 与 npm：

```sh
npm ci
npm run dev
npm run check
```

- `npm run check`：运行 Vitest 单元测试、TypeScript 类型检查和 Vite 生产构建。
- `npm run preview`：在本地预览构建好的 `dist/`。
- `npm run deploy:check`：执行 `wrangler deploy --dry-run` 校验 Worker 静态资源打包。
- CI/CD 自动部署：`.github/workflows/deploy.yml` 会在推送至 `main` 或手动触发时自动运行测试、构建并部署至 Cloudflare Workers（绑定自定义域名 `awmc.cafe`），需在仓库 Actions Secrets 中配置 `CLOUDFLARE_ACCOUNT_ID` 与 `CLOUDFLARE_API_TOKEN`。
- 本地手动部署：

```sh
npm run deploy
```

## Brand Motion

页面加载阶段展示圆盘滑条加载动画，加载完成后平滑衔接至 `AWMCharter` 品牌 Logo 展开动画；系统偏好减少动态效果时直接显示定格。

在页面中复用时，只需导入 `src/motion/BrandMotion.tsx`。组件返回透明背景的内联 SVG，支持 16:9 画幅和紧凑横版，不依赖网页背景或系统字体。

```tsx
<BrandMotion time={elapsedSeconds} compact /> // 网页横版，紧贴图标和字标
<BrandMotion time={elapsedSeconds} />         // 视频画幅，16:9
<BrandMotion compact />                       // 不传时间，显示最终定格
<BrandMotion pose={livePose} />               // 配合 loadingPoseAt / revealPoseAt 驱动实时加载
```

两种画幅都固定构图。把 `elapsedSeconds` 设为从播放开始经过的秒数；完整动画长 4.0 秒（120 BPM，八拍），超过时长后保持定格。

- 0–1.5 秒（第 0–3 拍）：加载阶段。画面中央出现极简细轨圆环，以及还原 AWMCharter 皮肤轮廓的紧密实心冰蓝 Slide 箭头与蓝白镂空星星，沿逆时针平滑旋转。
- 1.5–2.25 秒（第 3–4.5 拍）：滚轮归位。加载完成后，滚轮沿弧线缩旋并滚入 AWMC 图标右下角 C 的位置，箭头轨迹无缝凝结为品牌 C 字形并触发一次锁定涟漪。
- 2.05–3.20 秒（第 4.1–6.4 拍）：其余字母与副标题绘制。深色圆角底板浮现，W 与 M 沿相反方向起笔、A 紧随绘制；右侧 AWMCharter 字标逐字描边填充显现，下方 `Advanced Wheel Music-Game Charter` 四个缩写词首字母依次以冰蓝点亮并展开。
- 2.88–3.30 秒（第 5.75–6.6 拍）：字标与副标题中的 C 亮起一次冰蓝回应，随后回到定格配色。
- 3.30–4.00 秒（第 6.6–8 拍）：完整无遮罩定格。

`timeline.ts` 负责节拍与实时加载衔接参数（`loadingPoseAt` / `computeDockParams` / `revealPoseAt`），`glyphs.ts` 存放矢量字形。以 60 fps 导出时，第 n 帧传入 `n / 60`，依次渲染第 0 到 239 帧；无需启动播放器或等待动画完成。
