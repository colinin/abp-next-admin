<script setup lang="ts">
import { computed } from 'vue'
import { AbpNavbar } from '@abp/components'
import { useI18n } from '@abp/i18n'
import { getCountryRegionLabel, groupCountryRegions, type CountryRegion } from '../countries'
import { usePhoneChange } from '../usePhoneChange'

const i18n = useI18n()
const { t } = i18n
const { selectCountry } = usePhoneChange()
const language = computed(() => i18n.currentLanguage)
const groups = computed(() => groupCountryRegions(language.value))

function countryLabel(country: CountryRegion): string {
  return getCountryRegionLabel(country, language.value)
}

function chooseCountry(country: CountryRegion): void {
  selectCountry(country)
  void uni.navigateBack()
}
</script>

<template>
  <view style="display: flex; flex-direction: column; height: 100vh">
    <AbpNavbar :title="t('profile.selectCountryRegionTitle')" left-arrow safe-area-inset-top />
    <view style="flex: 1; min-height: 0">
      <wd-index-bar sticky>
        <template v-for="group in groups" :key="group.index">
          <wd-index-anchor :index="group.index">{{ group.index }}</wd-index-anchor>
          <wd-cell-group :border="false" custom-style="padding-right: 24px">
            <wd-cell
              v-for="country in group.countries"
              :key="country.code"
              :title="countryLabel(country)"
              :value="country.dialCode"
              is-link
              @click="chooseCountry(country)"
            />
          </wd-cell-group>
        </template>
      </wd-index-bar>
    </view>
  </view>
</template>
