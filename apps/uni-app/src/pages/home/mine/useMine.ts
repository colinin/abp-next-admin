import { computed, ref } from 'vue'
import { onPullDownRefresh, onShow } from '@dcloudio/uni-app'
import { useDialog, useToast } from '@wot-ui/ui'
import { useProfile } from '@abp/account'
import { ABP_SESSION_STATE, ABP_STORAGE, container } from '@abp/core'
import { useI18n } from '@abp/i18n'
import { useAuth } from '@/hooks/useAuth'
import defaultAvatar from '@img/default-avatar.png'

function goToTab(url: string): void {
  void uni.switchTab({ url })
}

function goToSettings(): void {
  uni.navigateTo({ url: '/pages/settings/index' })
}

export function useMine() {
  const dialog = useDialog()
  const toast = useToast()
  const { t } = useI18n()
  const session = container.resolve(ABP_SESSION_STATE)
  const storages = container.resolveAll(ABP_STORAGE)
  const { user: authUser, isAuthenticated: authenticated, goToLogin, restoreSession } = useAuth()
  const profileApi = useProfile(defaultAvatar)
  const { avatarUrl } = profileApi
  const tenant = session.getTenant$()
  const appVersion = ref('')

  function handleAvatarError(): void {
    profileApi.handleAvatarError()
  }

  function readProfileText(keys: readonly string[]): string {
    const profile = authUser.value?.profile as Record<string, unknown> | undefined
    if (!profile) {
      return ''
    }
    for (const key of keys) {
      const value = profile[key]
      if (typeof value === 'string' && value.trim()) {
        return value.trim()
      }
    }
    return ''
  }

  const name = computed(() => readProfileText(['name', 'given_name']))
  const username = computed(() =>
    readProfileText(['preferred_username', 'unique_name', 'username']),
  )
  const displayName = computed(() => {
    if (!authenticated.value) {
      return t('mine.guest')
    }
    return name.value || username.value || t('mine.defaultUser')
  })
  const secondaryText = computed(() => {
    if (!authenticated.value) {
      return ''
    }
    if (tenant.value?.name && username.value) {
      return `${tenant.value.name} / ${username.value}`
    }
    return username.value
  })
  const cardAction = computed(() => (authenticated.value ? t('mine.profile') : t('mine.login')))

  async function refreshProfile(forceUpdate = false): Promise<void> {
    try {
      if (!authenticated.value) {
        await restoreSession()
      }
      if (!authenticated.value) {
        return
      }
      await profileApi.loadProfile(forceUpdate)
    } catch {
      toast.error({ msg: t('profile.loadFailed') })
    } finally {
      if (forceUpdate) {
        uni.stopPullDownRefresh()
      }
    }
  }

  onShow(() => {
    void refreshProfile()
    const app = uni.getAppBaseInfo()
    appVersion.value = app.appWgtVersion ?? app.appVersion
  })

  onPullDownRefresh(() => {
    void refreshProfile(true)
  })

  function handleProfileAction(): void {
    if (!authenticated.value) {
      goToLogin()
      return
    }
    uni.navigateTo({ url: '/pages/home/mine/profile/index' })
  }

  function showAbout(): void {
    toast.info({ msg: 'ABP · @abp/core 0.1.0 · uni-app' })
  }

  async function clearCache(): Promise<void> {
    try {
      const result = await dialog.confirm({
        title: t('mine.clearCache'),
        msg: t('mine.clearCacheConfirmMessage'),
        confirmButtonText: t('mine.clearCacheConfirmAction'),
        cancelButtonText: t('common.cancel'),
      })
      if (result.action !== 'confirm') {
        return
      }
    } catch {
      return
    }

    try {
      for (const storage of storages) {
        storage.clear()
      }
      void refreshProfile(true)
      toast.success({ msg: t('mine.clearCacheSuccess') })
    } catch {
      toast.error({ msg: t('mine.clearCacheFailed') })
    }
  }

  return {
    displayName,
    secondaryText,
    cardAction,
    avatarUrl,
    handleAvatarError,
    appVersion,
    handleProfileAction,
    goToTab,
    goToSettings,
    showAbout,
    clearCache,
  }
}
