<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { useToast } from '@wot-ui/ui'
import { useProfile } from '@abp/account'
import { useI18n } from '@abp/i18n'
import { useNavbarBack } from '@/hooks/useNavbarBack'
import defaultAvatar from '@img/default-avatar.png'

const toast = useToast()
const { t } = useI18n()
const { canGoBack, goBack } = useNavbarBack()
const { profile, loading, avatarUrl, loadProfile, handleAvatarError } = useProfile(defaultAvatar)

function display(value?: string): string {
  if (value?.trim()) {
    return value.trim()
  }
  return loading.value ? t('profile.loading') : t('profile.notSet')
}

async function refreshProfile(): Promise<void> {
  try {
    await loadProfile()
  } catch {
    toast.error({ msg: t('profile.loadFailed'), duration: 1800 })
  }
}

onShow(() => {
  void refreshProfile()
})
</script>

<template>
  <view>
    <wd-navbar
      :title="t('profile.title')"
      :left-arrow="canGoBack"
      safe-area-inset-top
      @click-left="goBack"
    />
    <wd-cell-group border>
      <wd-cell :title="t('profile.avatar')" center>
        <wd-row align="middle" justify="end">
          <wd-avatar
            :src="avatarUrl"
            mode="aspectFit"
            :size="40"
            shape="round"
            @error="handleAvatarError"
          />
          <wd-icon name="right" custom-class="wd-cell__arrow-right" />
        </wd-row>
      </wd-cell>
      <wd-cell :title="t('profile.userName')" :value="display(profile?.userName)" />
      <wd-cell :title="t('profile.email')" :value="display(profile?.email)" />
      <wd-cell :title="t('profile.phoneNumber')" :value="display(profile?.phoneNumber)" />
      <wd-cell :title="t('profile.surname')" :value="display(profile?.surname)" />
      <wd-cell :title="t('profile.name')" :value="display(profile?.name)" />
    </wd-cell-group>

    <wd-toast />
  </view>
</template>
