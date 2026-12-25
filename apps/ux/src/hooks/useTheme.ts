import { onShow } from '@dcloudio/uni-app'
import { computed, onMounted, ref, watch } from 'vue'
import { nativeThemeColorsByMode, themeVarsByMode, type ThemeMode } from '@/styles'

const THEME_STORAGE_KEY = 'abp.theme'

export type ThemePreference = ThemeMode | 'system'

const systemTheme = ref<ThemeMode>('light')
const themePreference = ref<ThemePreference>('system')
const theme = computed<ThemeMode>(() =>
  themePreference.value === 'system' ? systemTheme.value : themePreference.value,
)
const themeVars = computed(() => themeVarsByMode[theme.value])
let initialized = false

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark'
}

function isThemePreference(value: unknown): value is ThemePreference {
  return isThemeMode(value) || value === 'system'
}

function readStoredPreference(): ThemePreference | null {
  try {
    const value = uni.getStorageSync(THEME_STORAGE_KEY)
    return isThemePreference(value) ? value : null
  } catch {
    return null
  }
}

function readSystemTheme(): ThemeMode {
  const systemInfo = uni.getSystemInfoSync()
  return systemInfo.theme === 'dark' ? 'dark' : 'light'
}

function ensureInitialized(): void {
  if (initialized) {
    return
  }
  initialized = true
  systemTheme.value = readSystemTheme()
  themePreference.value = readStoredPreference() ?? 'system'
}

/** 用户确认后调用：切换并持久化主题偏好；选择跟随系统时实时使用当前系统主题。 */
export function setThemePreference(nextPreference: ThemePreference): void {
  themePreference.value = nextPreference
  if (nextPreference === 'system') {
    systemTheme.value = readSystemTheme()
  }
  try {
    uni.setStorageSync(THEME_STORAGE_KEY, nextPreference)
  } catch {
    // 存储不可用时仍保留本次会话内的主题切换。
  }
}

const handleThemeChange: Parameters<typeof uni.onThemeChange>[0] = (result) => {
  systemTheme.value = result.theme === 'dark' ? 'dark' : 'light'
}
let themeListenerRegistered = false

function registerThemeListener(): void {
  if (themeListenerRegistered) {
    return
  }
  themeListenerRegistered = true
  uni.onThemeChange(handleThemeChange)
}

/** 把当前主题同步到原生导航栏与 tabBar：tabBar 选中色使用 Wot 默认主色。 */
export function syncNativeTheme(): void {
  const colors = nativeThemeColorsByMode[theme.value]
  uni.setNavigationBarColor({
    frontColor: colors.navigationBarFrontColor,
    backgroundColor: colors.navigationBarBackgroundColor,
    fail: () => {
      // 原生导航栏在部分运行环境不可用；页面样式仍由 Wot ConfigProvider 提供。
    },
  })
  uni.setTabBarStyle({
    color: colors.tabBarColor,
    selectedColor: colors.tabBarSelectedColor,
    backgroundColor: colors.tabBarBackgroundColor,
    fail: () => {
      // 非 tabBar 页面在当前平台可能没有原生 tabBar；回到 tabBar 页面时由 onShow 再次同步。
    },
  })
}

/** 页面在 onShow 时同步原生导航栏 / tabBar 主题，覆盖从设置页返回与切换 tab 等场景。 */
export function useNativeTheme(): void {
  onShow(() => {
    syncNativeTheme()
  })
}

/**
 * 共享的 Wot 主题状态：初始跟随系统，用户在设置页确认后持久化所选主题。
 */
export function useTheme() {
  ensureInitialized()

  onMounted(() => {
    systemTheme.value = readSystemTheme()
    syncNativeTheme()
    registerThemeListener()
  })

  watch(theme, () => {
    syncNativeTheme()
  })

  return { theme, themeVars, themePreference, setThemePreference }
}
