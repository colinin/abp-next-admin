<script setup lang="ts">
import { computed } from 'vue'
import { useToast } from '@wot-ui/ui'
import { useI18n } from '@abp/i18n'
import { useNavbarBack } from '@/hooks/useNavbarBack'
import { getCountryRegionLabel } from './countries'
import { usePhoneChange } from './usePhoneChange'

const toast = useToast()
const i18n = useI18n()
const { t } = i18n
const { canGoBack, goBack } = useNavbarBack()
const { state, dialCode, phoneDigits, setPhoneNumber } = usePhoneChange()
const currentLanguage = computed(() => i18n.currentLanguage)
const countryLabel = computed(() => getCountryRegionLabel(state.country, currentLanguage.value))

function goToCountrySelector(): void {
  void uni.navigateTo({ url: '/pages/home/mine/profile/phone/country/index' })
}

function goToVerify(): void {
  if (!phoneDigits.value) {
    toast.error({ msg: t('profile.phoneRequired'), duration: 1800 })
    return
  }
  setPhoneNumber(phoneDigits.value)
  void uni.navigateTo({
    url: `/pages/home/mine/profile/phone/verify/index?dialCode=${encodeURIComponent(dialCode.value)}&phoneNumber=${encodeURIComponent(phoneDigits.value)}`,
  })
}
</script>

<template>
  <view>
    <wd-navbar
      :title="t('profile.phoneChangeTitle')"
      :left-arrow="canGoBack"
      safe-area-inset-top
      @click-left="goBack"
    />
    <wd-cell-group border :title-width="120">
      <wd-cell
        :title="t('profile.countryRegion')"
        :value="countryLabel"
        is-link
        @click="goToCountrySelector"
      />
      <wd-cell :title="t('profile.phoneNumber')" center>
        <wd-input
          v-model="state.phoneNumber"
          type="number"
          :placeholder="t('profile.phoneNumberPlaceholder')"
          :maxlength="20"
          compact
          align-right
          clearable
        >
          <template #prefix>{{ dialCode }}</template>
        </wd-input>
      </wd-cell>
    </wd-cell-group>
    <wd-gap />
    <view class="m-2">
      <wd-button type="primary" size="large" round block @click="goToVerify">
        {{ t('profile.next') }}
      </wd-button>
    </view>
    <wd-gap />
    <wd-toast />
  </view>
</template>
