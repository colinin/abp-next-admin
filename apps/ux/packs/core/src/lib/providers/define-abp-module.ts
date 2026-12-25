import type { AbpModule, AbpModuleOptions } from '../models/module.models'
import type { AbpProvider } from '../models/provider.models'

/**
 * 创建不可变的 ABP 模块描述。
 * imports 中的模块总是先于导入者注册，因此导入者可以重新提供 Token 覆盖默认实现。
 */
export function defineAbpModule(options: AbpModuleOptions): AbpModule {
  const name = options.name.trim()
  if (!name) {
    throw new Error('[abp] A module name must not be empty.')
  }

  const imports = [...(options.imports ?? [])]
  for (const imported of imports) {
    if (!imported || imported.kind !== 'abp.module') {
      throw new Error(`[abp] Module "${name}" imports an invalid ABP module.`)
    }
  }

  const providers: readonly AbpProvider[] = Object.freeze(
    (options.providers ?? []).map((provider) => Object.freeze({ ...provider })),
  )

  return Object.freeze({
    kind: 'abp.module' as const,
    name,
    imports: Object.freeze(imports),
    providers,
  })
}
