<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { onShow, onPullDownRefresh } from '@dcloudio/uni-app'
import { useToast } from '@wot-ui/ui'
import { useProfile } from '@abp/account'
import { AbpIconCell } from '@abp/components'
import { ABP_SESSION_STATE, container } from '@abp/core'
import { useI18n } from '@abp/i18n'
import { useAuth } from '@/hooks/useAuth'
import defaultAvatar from '@img/default-avatar.png'

definePage({
  style: {
    enablePullDownRefresh: true,
  },
})

const toast = useToast()
const { t } = useI18n()
const session = container.resolve(ABP_SESSION_STATE)
const { user: authUser, isAuthenticated: authenticated, goToLogin, restoreSession } = useAuth()
const { avatarUrl, handleAvatarError, loadProfile } = useProfile(defaultAvatar)
const tenant = session.getTenant$()
const appVersion = ref('')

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
const username = computed(() => readProfileText(['preferred_username', 'unique_name', 'username']))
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
    await loadProfile(forceUpdate)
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

function goToTab(url: string): void {
  uni.switchTab({ url })
}

function goToSettings(): void {
  uni.navigateTo({ url: '/pages/settings/index' })
}

function showAbout(): void {
  toast.info({ msg: 'ABP · @abp/core 0.1.0 · uni-app' })
}

function clearSession(): void {
  session.clear()
  toast.success({ msg: t('mine.clearSessionSuccess') })
}
</script>

<template>
  <view>
    <wd-navbar :title="t('tabbar.mine')" safe-area-inset-top />
    <wd-cell-group border>
      <wd-cell
        center
        is-link
        :title="displayName"
        :label="secondaryText"
        @click="handleProfileAction"
      >
        <template #prefix>
          <wd-avatar
            :src="avatarUrl"
            mode="aspectFit"
            :size="56"
            shape="round"
            custom-class="wd-cell__prefix"
            @error="handleAvatarError"
          />
        </template>
        <template #default>
          <text>{{ cardAction }}</text>
        </template>
      </wd-cell>
    </wd-cell-group>

    <wd-gap bg-color="var(--wot-filled-bottom)" />

    <wd-cell-group border>
      <AbpIconCell
        :title="t('mine.todo')"
        icon="check-circle-fill"
        icon-color="var(--wot-primary-6)"
        is-link
        @click="goToTab('/pages/home/todo/index')"
      />
      <AbpIconCell
        :title="t('mine.messageCenter')"
        icon="message"
        icon-color="var(--wot-success-main)"
        is-link
        @click="goToTab('/pages/home/message/index')"
      />
    </wd-cell-group>

    <wd-gap bg-color="var(--wot-filled-bottom)" />

    <wd-cell-group border>
      <AbpIconCell
        :title="t('mine.clearSession')"
        icon="delete"
        icon-color="var(--wot-danger-main)"
        is-link
        @click="clearSession"
      />
      <AbpIconCell
        :title="t('mine.about')"
        icon="info-circle-fill"
        icon-color="var(--wot-warning-main)"
        is-link
        :value="appVersion"
        @click="showAbout"
      />
    </wd-cell-group>

    <wd-gap bg-color="var(--wot-filled-bottom)" />

    <wd-cell-group border>
      <AbpIconCell
        :title="t('settings.title')"
        icon="settings"
        icon-color="var(--wot-primary-6)"
        is-link
        @click="goToSettings"
      />
    </wd-cell-group>

    <wd-toast />
  </view>
</template>
