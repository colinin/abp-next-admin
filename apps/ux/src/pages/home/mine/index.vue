<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useToast } from '@wot-ui/ui'
import { useProfile } from '@abp/account'
import { AbpIconCell } from '@abp/components'
import { ABP_SESSION_STATE, AbpTenantService, container } from '@abp/core'
import { useAuth } from '@/hooks/useAuth'
import { useNativeTheme } from '@/hooks/useTheme'
import defaultAvatar from '@img/default-avatar.png'

const toast = useToast()
useNativeTheme()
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
    return '游客'
  }
  return name.value || username.value || '用户'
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
const cardAction = computed(() => (authenticated.value ? '个人中心' : '去登录'))

function refreshProfile(): void {
  if (!authenticated.value) {
    return
  }
  // 资料加载失败时仍可展示 OAuth 会话中的姓名，不阻断个人页。
  void loadProfile().catch(() => undefined)
}

onShow(() => {
  refreshProfile()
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
  toast.success({ msg: '已清除本地会话（abpSession）', duration: 1600 })
}
</script>

<template>
  <view>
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
        title="我的待办"
        icon="check-circle-fill"
        icon-color="var(--wot-primary-6)"
        is-link
        @click="goToTab('/pages/home/todo/index')"
      />
      <AbpIconCell
        title="消息中心"
        icon="message"
        icon-color="var(--wot-success-main)"
        is-link
        @click="goToTab('/pages/home/message/index')"
      />
    </wd-cell-group>

    <wd-gap bg-color="var(--wot-filled-bottom)" />

    <wd-cell-group border>
      <AbpIconCell
        title="关于 ABP"
        icon="info-circle-fill"
        icon-color="var(--wot-warning-main)"
        is-link
        @click="showAbout"
      />
      <AbpIconCell
        title="清除本地会话"
        icon="delete"
        icon-color="var(--wot-danger-main)"
        is-link
        @click="clearSession"
      />
    </wd-cell-group>

    <wd-gap bg-color="var(--wot-filled-bottom)" />

    <wd-cell-group border>
      <AbpIconCell
        title="设置"
        icon="settings"
        icon-color="var(--wot-primary-6)"
        is-link
        @click="goToSettings"
      />
    </wd-cell-group>

    <wd-toast />
  </view>
</template>
