import type { ComponentResolver } from '@uni-helper/vite-plugin-uni-components'
import { kebabCase } from '@uni-helper/vite-plugin-uni-components'

/**
 * 把模板里使用的 Wot 组件名解析到 @wot-ui/ui 的 SFC。
 * 同时接受 wd-button 与 WdButton 两种写法；pages.config.ts 的 easycom 规则负责非 Vite 场景。
 *
 * Wot 的 SFC 只有默认导出；`name` 会被当成类型声明中的具名导入，
 * 因此必须显式返回 `default`，否则生成的 GlobalComponents 会变成不存在的 `['WdButton']`。
 */
export function WotResolver(): ComponentResolver {
  return {
    type: 'component',
    resolve(name) {
      const isPascalCase = /^Wd[A-Z]/.test(name)
      const tag = isPascalCase ? kebabCase(name) : name
      if (tag === 'wd-rich-text-node') {
        return {
          name: 'default',
          from: '@wot-ui/ui/components/wd-rich-text/render/wd-rich-text-node.vue',
        }
      }
      if (isPascalCase) {
        return {
          name: 'default',
          from: `@wot-ui/ui/components/${tag}/${tag}.vue`,
        }
      }
      if (/^wd-[a-z0-9-]+$/.test(name)) {
        return {
          name: 'default',
          from: `@wot-ui/ui/components/${name}/${name}.vue`,
        }
      }
      return undefined
    },
  }
}
