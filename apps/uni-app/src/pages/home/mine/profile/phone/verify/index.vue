<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { useI18n } from '@abp/i18n'
import { useNavbarBack } from '@/hooks/useNavbarBack'
import { COUNTRY_REGIONS } from '../countries'
import { usePhoneChange } from '../usePhoneChange'
import { usePhoneVerification } from '../usePhoneVerification'

const { t } = useI18n()
const { canGoBack, goBack } = useNavbarBack()
const { state, dialCode, selectCountry, setPhoneNumber } = usePhoneChange()
const { code, countdown, sendingCode, submitting, sendCode, submit } = usePhoneVerification()

function decodeQuery(value: unknown): string {
  if (typeof value !== 'string') {
    return ''
  }
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

onLoad((options) => {
  const queryDialCode = decodeQuery(options?.dialCode)
  const queryPhoneNumber = decodeQuery(options?.phoneNumber)
  if (queryDialCode) {
    const country = COUNTRY_REGIONS.find((item) => item.dialCode === queryDialCode)
    if (country) {
      selectCountry(country)
    }
  }
  if (queryPhoneNumber) {
    setPhoneNumber(queryPhoneNumber.replace(/\D/g, ''))
  }
})
</script>

<template>
  <view>
    <wd-navbar
      :title="t('profile.verifyPhoneTitle')"
      :left-arrow="canGoBack"
      safe-area-inset-top
      @click-left="goBack"
    />
    <wd-cell-group border title-width="150">
      <wd-cell :title="t('profile.phoneNumber')" center>
        <wd-input :model-value="state.phoneNumber" type="number" readonly compact>
          <template #prefix>{{ dialCode }}</template>
        </wd-input>
      </wd-cell>
      <wd-cell :title="t('profile.verificationCode')" center>
        <wd-input
          v-model="code"
          type="number"
          :maxlength="6"
          :placeholder="t('profile.codePlaceholder')"
          compact
        >
          <template #suffix>
            <wd-button
              size="small"
              type="primary"
              variant="text"
              :loading="sendingCode"
              :disabled="sendingCode || countdown > 0"
              @click="sendCode"
            >
              {{ countdown > 0 ? t('profile.codeCountdown', countdown) : t('profile.getCode') }}
            </wd-button>
          </template>
        </wd-input>
      </wd-cell>
    </wd-cell-group>
    <wd-gap />
    <view class="m-2">
      <wd-button
        type="primary"
        size="large"
        round
        block
        :loading="submitting"
        :disabled="submitting"
        @click="submit"
      >
        {{ t('profile.confirmPhoneChange') }}
      </wd-button>
    </view>
    <wd-gap />
    <wd-toast />
  </view>
</template>
