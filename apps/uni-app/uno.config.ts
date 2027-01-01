import { FileSystemIconLoader } from '@iconify/utils/lib/loader/node-loaders'
import { presetUni } from '@uni-helper/unocss-preset-uni'
import { presetLegacyCompat } from '@unocss/preset-legacy-compat'
import { defineConfig, presetIcons, transformerDirectives, transformerVariantGroup } from 'unocss'

const normalizeIcon = (svg: string): string => {
  const colored = svg.includes('fill="') ? svg : svg.replace(/^<svg /, '<svg fill="currentColor" ')
  return colored
    .replace(/(<svg.*?width=)"(.*?)"/, '$1"1em"')
    .replace(/(<svg.*?height=)"(.*?)"/, '$1"1em"')
}

export default defineConfig({
  presets: [
    presetUni({ attributify: false }),
    presetIcons({
      scale: 1.2,
      warn: true,
      extraProperties: {
        display: 'inline-block',
        'vertical-align': 'middle',
      },
      collections: {
        // app/src/static/abp-icons/*.svg -> class="i-abp-icons-<filename>"
        'abp-icons': FileSystemIconLoader('./app/src/static/abp-icons', normalizeIcon),
      },
    }),
    // 低版本 Android WebView 不识别 oklch，也不兼容空格分隔的 rgb() 通道。
    presetLegacyCompat({
      commaStyleColorFunction: true,
      legacyColorSpace: true,
    }),
  ],
  transformers: [transformerDirectives(), transformerVariantGroup()],
  shortcuts: {
    'flex-center': 'flex items-center justify-center',
    'flex-between': 'flex items-center justify-between',
  },
  safelist: ['i-abp-icons-mark'],
  rules: [
    [
      'p-safe',
      {
        padding:
          'env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)',
      },
    ],
    ['pt-safe', { 'padding-top': 'env(safe-area-inset-top)' }],
    ['pb-safe', { 'padding-bottom': 'env(safe-area-inset-bottom)' }],
  ],
  theme: {
    colors: {
      brand: {
        DEFAULT: 'var(--wot-primary-6, #146c5b)',
        dark: '#17352e',
        deep: '#102a24',
        forest: '#143d33',
        soft: '#e4f2ed',
      },
      ink: '#17332c',
      muted: '#7b857c',
      card: '#fffdf9',
      paper: '#f4f1ea',
      line: '#e9e5da',
      gold: '#f4dc8a',
    },
    fontSize: {
      '2xs': ['20rpx', '28rpx'],
      '3xs': ['18rpx', '26rpx'],
    },
  },
})
