<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { ABP_ENVIRONMENT, container } from '@abp/core'
import { useI18n } from '@abp/i18n'
import { useAuth } from '@/hooks/useAuth'
import { useNavbarBack } from '@/hooks/useNavbarBack'
import AbpBrandIcon from '@/components/AbpBrandIcon/AbpBrandIcon.vue'

type LoginPhase = 'checking' | 'idle' | 'redirecting' | 'callback' | 'success' | 'error'

const {
  clearOAuthQueryFromUrl,
  completeLogin,
  goToHome,
  login,
  restoreSession,
  takeOAuthCallbackUrl,
} = useAuth()
const { t } = useI18n()
const { canGoBack, goBack } = useNavbarBack()
const environment = container.resolve(ABP_ENVIRONMENT)
const phase = ref<LoginPhase>('checking')
const errorMessage = ref('')

const authority = computed(() => {
  const configured = environment.getIssuer() ?? environment.getApiUrl()
  return configured.replace(/\/+$/, '') || t('login.notConfigured')
})
const clientId = computed(() => environment.snapshot.oAuthConfig?.clientId ?? '')
const redirecting = computed(() => phase.value === 'redirecting')
const loggingIn = computed(
  () => phase.value === 'checking' || phase.value === 'callback' || phase.value === 'success',
)
const loginLabel = computed(() => {
  if (phase.value === 'redirecting') return t('login.redirecting')
  if (errorMessage.value) return t('login.relogin')
  return t('login.useSso')
})
const loadingText = computed(() => {
  if (phase.value === 'callback') return t('login.callbackLoading')
  if (phase.value === 'success') return t('login.successLoading')
  return t('login.checking')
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
        throw new Error(t('login.invalidCallback'))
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
  return t('login.failed')
}
</script>

<template>
  <view>
    <wd-navbar
      :title="t('login.title')"
      :left-arrow="canGoBack"
      safe-area-inset-top
      @click-left="goBack"
    />
    <wd-card>
      <wd-row align="middle" justify="center">
        <abp-brand-icon :size="88" />
      </wd-row>
      <wd-gap />
      <wd-row align="middle" justify="center">
        <wd-text text="ABP" size="28px" bold color="var(--wot-text-main)" line-height="34px" />
      </wd-row>
      <wd-row align="middle" justify="center">
        <wd-text text="LINGYUN ABP · uni-app" size="13px" color="var(--wot-text-secondary)" />
      </wd-row>
      <wd-gap />
      <view v-if="loggingIn">
        <wd-loading :text="loadingText" direction="horizontal" />
      </view>
      <view v-else>
        <wd-cell-group :border="false">
          <wd-cell :title="t('login.authority')" :value="authority" />
          <wd-cell :title="t('login.client')" :value="clientId || t('login.notConfigured')" />
          <wd-cell :title="t('login.grantType')" value="OIDC / PKCE" />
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
  </view>
</template>
