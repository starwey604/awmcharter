import type { ThemeId } from '../theme/ThemeContext'

export type ShowcaseSlot =
  | 'desktop'
  | 'tablet'
  | 'mobile'
  | 'playtest'
  | 'tool-disc'
  | 'tool-pick'
  | 'tool-sync'
  | 'onboarding'

export interface ShowcaseSpec {
  slot: ShowcaseSlot
  label: string
  alt: string
  aspectRatio: string
}

export const SHOWCASE_SPECS: Record<ShowcaseSlot, ShowcaseSpec> = {
  desktop: {
    slot: 'desktop',
    label: '桌面双栏布局 · Irregular',
    alt: 'AWMCharter 桌面端双栏编辑界面截图，展示圆盘实时预览与谱面代码编辑器',
    aspectRatio: '1440 / 900',
  },
  tablet: {
    slot: 'tablet',
    label: '平板分屏布局 · Irregular',
    alt: 'AWMCharter 平板端分屏编辑界面截图，展示触控友好的双区排布',
    aspectRatio: '900 / 1100',
  },
  mobile: {
    slot: 'mobile',
    label: '手机竖屏布局 · Irregular',
    alt: 'AWMCharter 手机端竖屏编辑界面截图，单手可随时写谱与预览',
    aspectRatio: '390 / 844',
  },
  playtest: {
    slot: 'playtest',
    label: '即写即玩 · 原地试玩模式',
    alt: 'AWMCharter 内置试玩模式截图，展示实时判定与音符演出',
    aspectRatio: '1280 / 800',
  },
  'tool-disc': {
    slot: 'tool-disc',
    label: '盘面直编 · 音符与滑条候选',
    alt: 'AWMCharter 盘面直编界面截图，支持圆盘点击创建音符与多条滑条路径一键定稿',
    aspectRatio: '1280 / 820',
  },
  'tool-pick': {
    slot: 'tool-pick',
    label: '智能采音与测速 · 音频分析',
    alt: 'AWMCharter 智能采音与自动测速面板截图，支持声学智能吸附',
    aspectRatio: '1280 / 820',
  },
  'tool-sync': {
    slot: 'tool-sync',
    label: '毫秒级音画对轨 · 波形与 PV 对齐',
    alt: 'AWMCharter 音轨波形与 PV 视频双轨对齐视图截图，支持 ±1ms 微调偏移',
    aspectRatio: '1280 / 820',
  },
  onboarding: {
    slot: 'onboarding',
    label: '零门槛起步 · 内置交互式指引',
    alt: 'AWMCharter 交互式入门教程与实时语法提示界面截图',
    aspectRatio: '1280 / 820',
  },
}

export function showcaseImageSrc(theme: ThemeId, slot: ShowcaseSlot) {
  return `/media/showcase/${theme}-${slot}.webp`
}
