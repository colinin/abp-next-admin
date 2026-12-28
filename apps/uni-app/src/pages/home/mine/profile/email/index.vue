<script setup lang="ts">
import { useI18n } from '@abp/i18n'
import { useNavbarBack } from '@/hooks/useNavbarBack'
import { useEmailChange } from './useEmailChange'

const { t } = useI18n()
const { canGoBack, goBack } = useNavbarBack()
const { email, code, countdown, sendingCode, submitting, sendCode, submit } = useEmailChange()
</script>

<template>
  <view>
    <wd-navbar
      :title="t('profile.emailChangeTitle')"
      :left-arrow="canGoBack"
      safe-area-inset-top
      @click-left="goBack"
    />
    <wd-cell-group border title-width="150">
      <wd-cell :title="t('profile.newEmail')" center>
        <wd-input
          v-model="email"
          type="text"
          inputmode="email"
          :placeholder="t('profile.newEmailPlaceholder')"
          :maxlength="256"
          compact
          clearable
        />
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
        {{ t('profile.confirmEmailChange') }}
      </wd-button>
    </view>
    <wd-gap />
    <wd-toast />
  </view>
</template>
