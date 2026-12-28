<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { useToast } from '@wot-ui/ui'
import { useProfile } from '@abp/account'
import { useI18n } from '@abp/i18n'
import { useNavbarBack } from '@/hooks/useNavbarBack'
import defaultAvatar from '@img/default-avatar.png'
import { useProfileAvatar } from './useProfileAvatar'
import { useProfileEdit } from './useProfileEdit'

const toast = useToast()
const { t } = useI18n()
const { canGoBack, goBack } = useNavbarBack()
const { profile, loading, avatarUrl, loadProfile, handleAvatarError } = useProfile(defaultAvatar)
const { editing, saving, form, canEditUserName, canEditEmail, startEdit, cancelEdit, saveEdit } =
  useProfileEdit()
const { cropperVisible, cropperSource, avatarUploading, chooseAvatar, handleAvatarCrop } =
  useProfileAvatar(() => loadProfile(true))

function beginEdit(): void {
  startEdit(profile.value)
}

function goToChangePhone(): void {
  void uni.navigateTo({ url: '/pages/home/mine/profile/phone/index' })
}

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
    >
      <template #right>
        <wd-button
          v-if="!editing"
          :disabled="!profile"
          icon="edit"
          size="small"
          :text="t('profile.edit')"
          variant="plain"
          @click="beginEdit"
        />
      </template>
    </wd-navbar>
    <wd-cell-group border>
      <wd-cell
        :title="t('profile.avatar')"
        center
        :clickable="!avatarUploading"
        @click="chooseAvatar"
      >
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
      <template v-if="!editing">
        <wd-cell :title="t('profile.userName')" :value="display(profile?.userName)" />
        <wd-cell :title="t('profile.email')" :value="display(profile?.email)" />
        <wd-cell
          :title="t('profile.phoneNumber')"
          :value="display(profile?.phoneNumber)"
          is-link
          @click="goToChangePhone"
        />
        <wd-cell :title="t('profile.surname')" :value="display(profile?.surname)" />
        <wd-cell :title="t('profile.name')" :value="display(profile?.name)" />
      </template>
      <template v-else>
        <wd-cell :title="t('profile.userName')" center>
          <wd-input
            v-model="form.userName"
            :disabled="!canEditUserName"
            compact
            align-right
            clearable
          />
        </wd-cell>
        <wd-cell :title="t('profile.email')" center>
          <wd-input v-model="form.email" :disabled="!canEditEmail" compact align-right clearable />
        </wd-cell>
        <wd-cell :title="t('profile.phoneNumber')" :value="display(profile?.phoneNumber)" />
        <wd-cell :title="t('profile.surname')" center>
          <wd-input v-model="form.surname" compact align-right clearable />
        </wd-cell>
        <wd-cell :title="t('profile.name')" center>
          <wd-input v-model="form.name" compact align-right clearable />
        </wd-cell>
      </template>
    </wd-cell-group>

    <view v-if="editing" class="m-2">
      <wd-gap />
      <wd-button
        type="primary"
        size="large"
        round
        block
        :loading="saving"
        :disabled="saving"
        @click="saveEdit"
      >
        {{ t('profile.save') }}
      </wd-button>
      <wd-gap />
      <wd-button
        size="large"
        round
        block
        :disabled="saving"
        type="warning"
        variant="plain"
        @click="cancelEdit"
      >
        {{ t('common.cancel') }}
      </wd-button>
      <wd-gap />
    </view>

    <wd-img-cropper
      v-model="cropperVisible"
      :img-src="cropperSource"
      aspect-ratio="1:1"
      :cancel-button-text="t('common.cancel')"
      :confirm-button-text="t('common.confirm')"
      @confirm="handleAvatarCrop"
    />
    <wd-toast />
  </view>
</template>
