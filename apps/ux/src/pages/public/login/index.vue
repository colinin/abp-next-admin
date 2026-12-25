<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { ABP_ENVIRONMENT, container } from '@abp/core'
import { useAuth } from '@/hooks/useAuth'
import { useNativeTheme } from '@/hooks/useTheme'

definePage({
  style: {
    navigationBarTitleText: 'SSO 登录',
  },
})

type LoginPhase = 'checking' | 'idle' | 'redirecting' | 'callback' | 'success' | 'error'

const {
  clearOAuthQueryFromUrl,
  completeLogin,
  goToHome,
  login,
  restoreSession,
  takeOAuthCallbackUrl,
} = useAuth()
useNativeTheme()
const environment = container.resolve(ABP_ENVIRONMENT)
const phase = ref<LoginPhase>('checking')
const errorMessage = ref('')

const authority = computed(() => {
  const configured = environment.getIssuer() ?? environment.getApiUrl()
  return configured.replace(/\/+$/, '') || '未配置'
})
const clientId = computed(() => environment.snapshot.oAuthConfig?.clientId ?? '')
const redirecting = computed(() => phase.value === 'redirecting')
const loggingIn = computed(
  () => phase.value === 'checking' || phase.value === 'callback' || phase.value === 'success',
)
const loginLabel = computed(() => {
  if (phase.value === 'redirecting') return '正在跳转到认证中心…'
  if (errorMessage.value) return '重新使用 SSO 登录'
  return '使用 SSO 登录'
})
const loadingText = computed(() => {
  if (phase.value === 'callback') return '正在完成 SSO 登录…'
  if (phase.value === 'success') return '登录成功，正在进入工作台…'
  return '正在检查登录状态…'
})

onLoad(() => {
  void bootstrap()
})

async function bootstrap(): Promise<void> {
  const callbackUrl = takeOAuthCallbackUrl()
  if (callbackUrl) {
    phase.value = 'callback'
    try {
      const loggedIn = await completeLogin(callbackUrl)
      if (!loggedIn) {
        throw new Error('OIDC 回调未返回有效会话')
      }
      clearOAuthQueryFromUrl()
      phase.value = 'success'
      goToHome()
    } catch (error) {
      clearOAuthQueryFromUrl()
      phase.value = 'error'
      errorMessage.value = formatError(error)
    }
    return
  }

  const authenticated = await restoreSession()
  if (authenticated) {
    phase.value = 'success'
    goToHome()
    return
  }
  phase.value = 'idle'
}

async function startSso(): Promise<void> {
  if (phase.value === 'redirecting' || loggingIn.value) return
  phase.value = 'redirecting'
  errorMessage.value = ''
  try {
    await login()
  } catch (error) {
    phase.value = 'error'
    errorMessage.value = formatError(error)
  }
}

function formatError(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message
  }
  return 'SSO 登录失败，请稍后重试。'
}
</script>

<template>
  <wd-card title="SSO 登录">
    <view v-if="loggingIn">
      <wd-loading :text="loadingText" direction="horizontal" />
    </view>
    <view v-else>
      <wd-cell-group :border="false">
        <wd-cell title="认证中心" :value="authority" />
        <wd-cell title="客户端" :value="clientId || '未配置'" />
        <wd-cell title="授权方式" value="OIDC / PKCE" />
      </wd-cell-group>
      <wd-notice-bar
        v-if="errorMessage"
        type="danger"
        :text="errorMessage"
        :scrollable="false"
        wrapable
      />
      <wd-gap />
      <wd-button
        type="primary"
        size="large"
        round
        block
        icon="link"
        :loading="redirecting"
        :disabled="redirecting"
        @click="startSso"
      >
        {{ loginLabel }}
      </wd-button>
    </view>
  </wd-card>
</template>
