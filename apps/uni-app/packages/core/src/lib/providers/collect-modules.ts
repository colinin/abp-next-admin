import type { AbpModule } from '../models/module.models'

/**
 * 深度优先展开模块图：依赖在前、按对象去重，并以访问状态检测循环引用。
 */
export function collectModules(roots: readonly AbpModule[]): AbpModule[] {
  const state = new Map<AbpModule, 'visiting' | 'visited'>()
  const ordered: AbpModule[] = []
  const path: AbpModule[] = []

  const visit = (module: AbpModule): void => {
    if (!module || module.kind !== 'abp.module') {
      throw new Error('[abp] Cannot register an invalid ABP module.')
    }
    const current = state.get(module)
    if (current === 'visited') {
      return
    }
    if (current === 'visiting') {
      const start = path.indexOf(module)
      const chain = [...path.slice(start), module].map((item) => item.name).join(' -> ')
      throw new Error(`[abp] Circular module import detected: ${chain}.`)
    }

    state.set(module, 'visiting')
    path.push(module)
    for (const imported of module.imports) {
      visit(imported)
    }
    path.pop()
    state.set(module, 'visited')
    ordered.push(module)
  }

  for (const root of roots) {
    visit(root)
  }
  return ordered
}
