import type { ConfigProviderThemeVars } from '@wot-ui/ui/components/wd-config-provider/theme-vars'
import { container } from '@abp/core'
import { onShow } from '@dcloudio/uni-app'
import { onMounted } from 'vue'
import type { ComputedRef, Ref } from 'vue'
import type { ThemeMode, ThemePreference } from '../models/theme.models'
import { ABP_THEME } from '../tokens/theme.token'

export interface UseThemeReturn {
  readonly theme: ComputedRef<ThemeMode>
  readonly themeColor: ComputedRef<string>
  readonly isDefaultThemeColor: ComputedRef<boolean>
  readonly themeVars: ComputedRef<ConfigProviderThemeVars>
  readonly themePreference: Ref<ThemePreference>
  setThemePreference(preference: ThemePreference): void
  setThemeColor(color: string | null): void
}

/** 只读取或修改共享主题状态，不注册任何应用级订阅；用于设置页等业务组件。 */
export function useThemePreference(): UseThemeReturn {
  const store = container.resolve(ABP_THEME)
  store.ensureThemeState()
  return {
    theme: store.theme,
    themeColor: store.themeColor,
    isDefaultThemeColor: store.isDefaultThemeColor,
    themeVars: store.themeVars,
    themePreference: store.themePreference,
    setThemePreference: store.setThemePreference,
    setThemeColor: store.setThemeColor,
  }
}

/**
 * 应用级主题 hook：只应在 App.ku.vue 调用。
 * 合并原 useTheme 与 useNativeTheme：初始化系统主题、注册一次系统主题监听，
 * 通过全局 watch 同步主题变化，并在 App.ku 挂载 / 页面显示时同步原生导航栏与 tabBar。
 */
export function useTheme(): UseThemeReturn {
  const store = container.resolve(ABP_THEME)
  store.ensureThemeState()
  store.ensureThemeEffect()

  onMounted(() => {
    store.registerSystemThemeListener()
    store.refreshSystemTheme()
    store.syncNativeTheme()
  })
  onShow(() => {
    store.syncNativeTheme()
  })

  return useThemePreference()
}
