import { computed, reactive } from 'vue'
import { DEFAULT_COUNTRY_REGION, type CountryRegion } from './countries'

interface PhoneChangeState {
  country: CountryRegion
  phoneNumber: string
}

const state = reactive<PhoneChangeState>({
  country: DEFAULT_COUNTRY_REGION,
  phoneNumber: '',
})

export function usePhoneChange() {
  const dialCode = computed(() => state.country.dialCode)
  const phoneDigits = computed(() => state.phoneNumber.replace(/\D/g, ''))
  const fullPhoneNumber = computed(() =>
    phoneDigits.value ? `${dialCode.value}${phoneDigits.value}` : '',
  )

  function selectCountry(country: CountryRegion): void {
    state.country = country
  }

  function setPhoneNumber(value: string): void {
    state.phoneNumber = value
  }

  function resetPhoneChange(): void {
    state.country = DEFAULT_COUNTRY_REGION
    state.phoneNumber = ''
  }

  return {
    state,
    dialCode,
    phoneDigits,
    fullPhoneNumber,
    selectCountry,
    setPhoneNumber,
    resetPhoneChange,
  }
}
