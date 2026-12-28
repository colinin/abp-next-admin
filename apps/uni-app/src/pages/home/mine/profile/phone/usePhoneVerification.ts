import { onUnmounted, ref } from 'vue'
import { useToast } from '@wot-ui/ui'
import { ABP_MANAGE_PROFILE_STATE, ABP_PROFILE } from '@abp/account'
import { AbpBusinessError, container } from '@abp/core'
import { useI18n } from '@abp/i18n'
import { usePhoneChange } from './usePhoneChange'

export function usePhoneVerification() {
  const toast = useToast()
  const { t } = useI18n()
  const profileService = container.resolve(ABP_PROFILE)
  const manageProfileState = container.resolve(ABP_MANAGE_PROFILE_STATE)
  const { fullPhoneNumber, resetPhoneChange } = usePhoneChange()

  const code = ref('')
  const countdown = ref(0)
  const sendingCode = ref(false)
  const submitting = ref(false)
  let countdownTimer: ReturnType<typeof setInterval> | null = null
  let navigateTimer: ReturnType<typeof setTimeout> | null = null

  function clearCountdownTimer(): void {
    if (countdownTimer) {
      clearInterval(countdownTimer)
      countdownTimer = null
    }
  }

  function startCountdown(defaultCountdown = 60): void {
    clearCountdownTimer()
    countdown.value = defaultCountdown
    countdownTimer = setInterval(() => {
      countdown.value -= 1
      if (countdown.value <= 0) {
        countdown.value = 0
        clearCountdownTimer()
      }
    }, 1000)
  }

  async function sendCode(): Promise<void> {
    if (sendingCode.value || countdown.value > 0) {
      return
    }
    if (!fullPhoneNumber.value) {
      toast.error({ msg: t('profile.phoneRequired'), duration: 1800 })
      return
    }
    sendingCode.value = true
    try {
      await profileService.sendChangePhoneNumberCode({
        newPhoneNumber: fullPhoneNumber.value,
      })
      startCountdown()
      toast.success({ msg: t('profile.codeSent'), duration: 1600 })
    } catch (error) {
      if (error instanceof AbpBusinessError && error.errorData?.RetryAfterSeconds) {
        const retryAfterSeconds = Number(error.errorData.RetryAfterSeconds)
        if (!Number.isNaN(retryAfterSeconds)) {
          toast.error({ msg: error.message, duration: 1800 })
          startCountdown(retryAfterSeconds)
          return
        }
      }
      toast.error({ msg: t('profile.codeSendFailed'), duration: 1800 })
    } finally {
      sendingCode.value = false
    }
  }

  async function submit(): Promise<void> {
    if (submitting.value) {
      return
    }
    const verifyCode = code.value.trim()
    if (!verifyCode) {
      toast.error({ msg: t('profile.codeRequired'), duration: 1800 })
      return
    }
    if (!fullPhoneNumber.value) {
      toast.error({ msg: t('profile.phoneRequired'), duration: 1800 })
      return
    }
    submitting.value = true
    try {
      const newPhoneNumber = fullPhoneNumber.value
      await profileService.changePhoneNumber({
        newPhoneNumber,
        code: verifyCode,
      })
      const current = manageProfileState.getProfile()
      if (current) {
        manageProfileState.setProfile({ ...current, phoneNumber: newPhoneNumber })
      }
      clearCountdownTimer()
      countdown.value = 0
      toast.success({ msg: t('profile.phoneChangeSuccess'), duration: 1600 })
      navigateTimer = setTimeout(() => {
        resetPhoneChange()
        uni.navigateBack({
          delta: 2,
          fail: () => {
            uni.redirectTo({ url: '/pages/home/mine/profile/index' })
          },
        })
      }, 700)
    } catch {
      toast.error({ msg: t('profile.phoneChangeFailed'), duration: 1800 })
    } finally {
      submitting.value = false
    }
  }

  onUnmounted(() => {
    clearCountdownTimer()
    if (navigateTimer) {
      clearTimeout(navigateTimer)
      navigateTimer = null
    }
  })

  return {
    code,
    countdown,
    sendingCode,
    submitting,
    sendCode,
    submit,
  }
}
