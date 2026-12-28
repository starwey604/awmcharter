# AWMCharter · Web

AWMCharter 的独立项目主页。React + TypeScript + Vite，使用 TanStack Router。这里只维护网页，不包含游戏源码、谱面、音频或发行包，也不需要访问游戏仓库。

## 开发

使用 Node.js 24 与 npm。

```sh
npm ci
npm run dev
```

- `npm run check`：运行 Vitest、TypeScript 类型检查和生产构建。
- `npm run preview`：在本地预览构建好的 `dist/`。

## Play the Logo

首页播放器可拖动、逐帧查看、变速、循环、全屏，并支持「模拟加载」实时体验任意时刻加载完成后的滚轮归位过渡。默认只播一次，系统偏好减少动态效果时直接显示定格。切换到 `/about` 查看项目介绍。

在其他页面复用时，只需导入 `src/motion/BrandMotion.tsx`。组件返回透明背景的内联 SVG，比例为 16:9，不依赖播放器、网页背景或系统字体。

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
