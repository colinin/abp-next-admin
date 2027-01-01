<script setup lang="ts">
import { ABP_ROUTER, container } from '@abp/core'
import { useI18n } from '@abp/i18n'
import { useValidation } from '@abp/validation'
import { computed, onMounted, reactive, ref } from 'vue'
import { ABP_AUTH_SERVICE } from '../../tokens/account.token'

interface LoginFormInstance {
  validate(): Promise<{ valid: boolean }>
}

type LoginPhase = 'checking' | 'idle' | 'submitting' | 'redirecting' | 'success' | 'error'

/** 通用登录组件，按 AuthService 返回的模式展示密码表单或等待 SSO 跳转。 */
const props = withDefaults(
  defineProps<{
    /** 品牌图片。 */
    brandImage?: string
    /** 品牌标题。 */
    brandTitle?: string
    /** 品牌副标题。 */
    brandSubtitle?: string
  }>(),
  {
    brandImage: '/static/brand/abp-icon.png',
    brandTitle: 'ABP',
    brandSubtitle: 'LINGYUN ABP · uni-app',
  },
)

const { t } = useI18n()
const validation = useValidation()
const authService = container.resolve(ABP_AUTH_SERVICE)
const router = container.resolve(ABP_ROUTER)
const formRef = ref<LoginFormInstance>()
const phase = ref<LoginPhase>('checking')
const errorMessage = ref('')
const form = reactive({
  userName: '',
  password: '',
})
const formSchema = computed(() =>
  validation.createFormSchema({
    userName: validation.fieldRequired({ name: t('account.login.userName') }),
    password: validation.fieldRequired({ name: t('account.login.password') }),
  }),
)

function formatError(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message
  }
  return t('account.login.failed')
}

async function initialize(): Promise<void> {
  phase.value = 'checking'
  errorMessage.value = ''
  try {
    const mode = await authService.init()
    if (mode === 'authenticated') {
      phase.value = 'success'
      await router.goHome()
      return
    }
    phase.value = mode === 'password' ? 'idle' : 'redirecting'
  } catch (error) {
    phase.value = 'error'
    errorMessage.value = formatError(error)
  }
}

async function handleLogin(): Promise<void> {
  if (phase.value === 'submitting') {
    return
  }
  const result = await formRef.value?.validate()
  if (!result?.valid) {
    return
  }
  phase.value = 'submitting'
  errorMessage.value = ''
  try {
    await authService.login({
      userName: form.userName.trim(),
      password: form.password,
    })
    form.password = ''
    phase.value = 'success'
    await router.goHome()
  } catch (error) {
    phase.value = 'idle'
    errorMessage.value = formatError(error)
  }
}

onMounted(() => {
  void initialize()
})
</script>

<template>
  <view class="abp-login">
    <wd-card custom-class="abp-login__brand-card">
      <wd-row v-if="props.brandImage" align="middle" justify="center">
        <wd-img
          :src="props.brandImage"
          :width="88"
          :height="88"
          mode="aspectFit"
          :show-loading="false"
          :show-error="false"
        />
      </wd-row>
      <wd-gap />
      <wd-row align="middle" justify="center">
        <wd-text
          :text="props.brandTitle"
          size="28px"
          bold
          color="var(--wot-text-main)"
          line-height="34px"
        />
      </wd-row>
      <wd-row v-if="props.brandSubtitle" align="middle" justify="center">
        <wd-text
          :text="props.brandSubtitle"
          size="13px"
          color="var(--wot-text-secondary)"
        />
      </wd-row>
    </wd-card>
    <wd-card custom-class="abp-login__form-card">
      <view v-if="phase === 'checking'">
        <wd-loading :text="t('account.login.checking')" direction="horizontal" />
      </view>
      <view v-else-if="phase === 'redirecting'">
        <wd-loading :text="t('account.login.redirecting')" direction="horizontal" />
      </view>
      <view v-else-if="phase === 'success'">
        <wd-loading :text="t('account.login.success')" direction="horizontal" />
      </view>
      <view v-else-if="phase === 'error'">
        <wd-notice-bar
          type="danger"
          :text="errorMessage || t('account.login.failed')"
          :scrollable="false"
          wrapable
        />
        <wd-gap />
        <wd-button type="primary" size="large" round block @click="initialize">
          {{ t('account.login.retry') }}
        </wd-button>
      </view>
      <view v-else>
        <wd-notice-bar
          v-if="errorMessage"
          type="danger"
          :text="errorMessage"
          :scrollable="false"
          wrapable
        />
        <wd-form ref="formRef" :model="form" :schema="formSchema" border validate-trigger="blur">
          <wd-form-item :title="t('account.login.userName')" prop="userName" center>
            <wd-input
              v-model="form.userName"
              :placeholder="t('account.login.userNamePlaceholder')"
              clearable
            />
          </wd-form-item>
          <wd-form-item :title="t('account.login.password')" prop="password" center>
            <wd-input
              v-model="form.password"
              type="text"
              show-password
              :placeholder="t('account.login.passwordPlaceholder')"
              @confirm="handleLogin"
            />
          </wd-form-item>
        </wd-form>
        <wd-gap />
        <wd-button
          type="primary"
          size="large"
          round
          block
          :loading="phase === 'submitting'"
          :disabled="phase === 'submitting'"
          @click="handleLogin"
        >
          {{
            phase === 'submitting'
              ? t('account.login.submitting')
              : t('account.login.submit')
          }}
        </wd-button>
      </view>
    </wd-card>
  </view>
</template>

<style lang="scss">
.abp-login .abp-login__brand-card,
.abp-login .abp-login__form-card {
  margin: 0 24rpx 24rpx;
}
</style>
