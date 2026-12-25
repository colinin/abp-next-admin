<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { ABP_ENVIRONMENT, container } from '@abp/core'
import { useAuth } from '@/hooks/useAuth'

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

const features = [
  'OIDC 授权码 + PKCE，全程不接触账号密码',
  '访问令牌交给 AbpStorage 统一持久化',
  '登录后自动携带 Bearer Token 访问 ABP 后端',
] as const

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
  <view class="relative min-h-screen overflow-hidden bg-paper pb-10 pt-3">
    <view class="relative z-1 mx-auto w-full max-w-[920px] box-border px-4">
      <view class="mb-5 flex items-center justify-between gap-3 px-1">
        <view class="flex min-w-0 items-center gap-3">
          <view
            class="h-[44px] w-[44px] flex shrink-0 items-center justify-center rounded-2xl bg-brand-dark text-[13px] font-extrabold tracking-wide text-gold shadow-lg"
          >
            ABP
          </view>
          <view class="flex min-w-0 flex-col">
            <text class="text-[15px] font-extrabold leading-tight tracking-wider text-ink">
              ABP / UNI-APP
            </text>
            <text class="mt-1 font-mono text-[11px] leading-tight text-muted">
              secure workspace access
            </text>
          </view>
        </view>
        <view class="flex shrink-0 items-center gap-2 font-mono text-[11px] text-muted">
          <view class="h-1.5 w-1.5 rounded-full bg-[#2f9e7c]" />
          <text>SECURE ACCESS</text>
        </view>
      </view>

      <view
        class="overflow-hidden rounded-[36px] bg-card shadow-2xl md:grid md:grid-cols-[1.05fr_0.95fr]"
      >
        <view
          class="relative overflow-hidden bg-gradient-to-br from-brand-deep via-brand-forest to-[#195a49] p-5 text-white md:p-8"
        >
          <view
            class="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(244,220,138,0.24)_0%,rgba(244,220,138,0)_68%)]"
          />
          <text
            class="pointer-events-none absolute -bottom-10 right-0 select-none text-[130px] font-black leading-none text-white/5"
          >
            ABP
          </text>

          <view class="relative z-1 flex h-full flex-col">
            <view
              class="flex items-center gap-3 font-mono text-[11px] font-semibold tracking-widest text-[#a9d8c9]"
            >
              <view class="h-0.5 w-5 bg-gold" />
              <text>SSO / SINGLE SIGN-ON</text>
            </view>
            <view class="mt-4">
              <text
                class="block text-[32px] font-black leading-[1.12] tracking-tight text-white md:text-[44px]"
              >
                一个身份，
              </text>
              <text
                class="block text-[32px] font-black leading-[1.12] tracking-tight text-gold md:text-[44px]"
              >
                通行整个工作台。
              </text>
            </view>
            <text
              class="mt-3 block max-w-[430px] text-[13px] leading-relaxed text-white/70 md:text-sm"
            >
              使用组织统一的身份认证中心登录 ABP。安全、快速，无需在应用内输入或保存密码。
            </text>
            <view class="mt-4 flex flex-col gap-2 md:gap-2.5">
              <view
                v-for="feature in features"
                :key="feature"
                class="flex items-start gap-2.5 text-[13px] leading-relaxed text-white/75"
              >
                <view class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                <text>{{ feature }}</text>
              </view>
            </view>
            <view
              class="mt-6 hidden flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 md:flex"
            >
              <text class="font-mono text-[10px] tracking-widest text-white/40">
                IDENTITY PROVIDER
              </text>
              <text class="font-mono text-xs font-semibold text-gold">
                {{ authority }}
              </text>
            </view>
          </view>
        </view>

        <view class="flex flex-col justify-center bg-card p-5 md:p-8">
          <view
            v-if="loggingIn"
            class="min-h-[280px] flex flex-col items-center justify-center gap-4"
          >
            <wd-loading :text="loadingText" color="#146c5b" size="36px" />
            <text class="text-xs text-muted">正在与认证中心安全通信，请稍候…</text>
          </view>

          <template v-else>
            <text class="font-mono text-[11px] font-bold tracking-widest text-[#a35b32]">
              SSO LOGIN
            </text>
            <text
              class="mt-2 block text-[32px] font-black leading-tight tracking-tight text-ink md:text-4xl"
            >
              欢迎回来
            </text>
            <text class="mt-2.5 block text-[13px] leading-relaxed text-muted md:text-sm">
              使用统一身份认证（SSO）登录 ABP，身份与账号由后端认证中心管理。
            </text>

            <view v-if="errorMessage" class="mt-5 overflow-hidden rounded-2xl">
              <wd-notice-bar type="danger" :text="errorMessage" :scrollable="false" wrapable />
            </view>

            <view
              class="mt-4 flex items-center gap-3 rounded-2xl border border-[#e1e5dc] bg-[#f6f7f2] p-3.5"
            >
              <view
                class="h-11 w-11 flex shrink-0 items-center justify-center rounded-2xl bg-brand-soft"
              >
                <wd-icon name="link" size="20px" color="#146c5b" />
              </view>
              <view class="min-w-0 flex-1">
                <text class="block font-mono text-[10px] tracking-wide text-muted">
                  IDENTITY AUTHORITY
                </text>
                <text class="mt-1 block break-all text-[13px] font-bold leading-snug text-ink">
                  {{ authority }}
                </text>
              </view>
              <view class="shrink-0">
                <wd-tag type="success" variant="light" round size="small">OIDC</wd-tag>
              </view>
            </view>

            <view class="mt-5">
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

            <view
              class="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-muted"
            >
              <text>授权码 + PKCE</text>
              <text>·</text>
              <text>安全会话</text>
              <template v-if="clientId">
                <text>·</text>
                <text class="font-mono">{{ clientId }}</text>
              </template>
            </view>
            <text class="mt-3 block text-center text-[11px] leading-relaxed text-muted">
              登录后将自动跳转回工作台。
            </text>
          </template>
        </view>
      </view>

      <view class="mt-5 flex flex-wrap items-center justify-between gap-2 px-1 pb-2">
        <text class="text-xs font-bold tracking-wide text-muted">ABP · @abp/oauth</text>
        <text class="text-[11px] text-muted">OIDC · Authorization Code + PKCE</text>
      </view>
    </view>
  </view>
</template>
