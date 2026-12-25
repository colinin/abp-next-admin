<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { onShow, onPullDownRefresh } from '@dcloudio/uni-app'
import { useToast } from '@wot-ui/ui'
import { useProfile } from '@abp/account'
import { AbpIconCell } from '@abp/components'
import { ABP_SESSION_STATE, AbpTenantService, container } from '@abp/core'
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
const tenantService = container.resolve(AbpTenantService)
const { user: authUser, isAuthenticated: authenticated, goToLogin } = useAuth()
const { avatarUrl, handleAvatarError, loadProfile } = useProfile(defaultAvatar)
const resolvedTenantName = ref('')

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
const tenantId = computed(() => readProfileText(['tenant_id', 'tenantid', 'tenantId']))
const claimedTenantName = computed(() =>
  readProfileText(['tenant_name', 'tenantname', 'tenantName']),
)
const tenantName = computed(() => claimedTenantName.value || resolvedTenantName.value)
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
  if (tenantName.value && username.value) {
    return `${tenantName.value} / ${username.value}`
  }
  return tenantName.value || username.value
})
const cardAction = computed(() => (authenticated.value ? t('mine.profile') : t('mine.login')))

async function refreshProfile(forceUpdate?: boolean) {
  if (forceUpdate !== true || !authenticated.value) {
    return
  }
  try {
    await loadProfile(forceUpdate)
  } finally {
    uni.stopPullDownRefresh()
  }
}

onShow(() => {
  refreshProfile()
})

onPullDownRefresh(() => {
  refreshProfile(true)
})

watch(
  [authenticated, tenantId, claimedTenantName],
  async ([isAuthenticated, currentTenantId, claimedName]) => {
    resolvedTenantName.value = ''
    if (!isAuthenticated || !currentTenantId || claimedName) {
      return
    }
    try {
      const result = await tenantService.findTenantById(currentTenantId)
      if (isAuthenticated && tenantId.value === currentTenantId && result.success && result.name) {
        resolvedTenantName.value = result.name
      }
    } catch {
      // 租户名只用于资料展示，查询失败时仍展示用户名。
    }
  },
  { immediate: true },
)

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
  toast.info({ msg: 'ABP · @abp/core 0.1.0 · uni-app', duration: 1800 })
}

function clearSession(): void {
  session.clear()
  toast.success({ msg: t('mine.clearSessionSuccess'), duration: 1600 })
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
        :title="t('mine.about')"
        icon="info-circle-fill"
        icon-color="var(--wot-warning-main)"
        is-link
        @click="showAbout"
      />
      <AbpIconCell
        :title="t('mine.clearSession')"
        icon="delete"
        icon-color="var(--wot-danger-main)"
        is-link
        @click="clearSession"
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
