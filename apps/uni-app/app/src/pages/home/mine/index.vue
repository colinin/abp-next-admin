<script setup lang="ts">
import { AbpIconCell } from '@abp/components'
import { useI18n } from '@abp/i18n'
import { useMine } from './useMine'

definePage({
  style: {
    enablePullDownRefresh: true,
  },
})

const { t } = useI18n()
const {
  displayName,
  secondaryText,
  cardAction,
  avatarUrl,
  handleAvatarError,
  appVersion,
  handleProfileAction,
  goToTab,
  goToSettings,
  showAbout,
  clearCache,
} = useMine()
</script>

<template>
  <view>
    <wd-navbar :title="t('tabbar.mine')" safe-area-inset-top />
    <wd-cell-group border>
      <wd-cell
        center
        is-link
        :title="displayName"
        :label="secondaryText"
        @click="handleProfileAction"
      >
        <template #prefix>
          <wd-avatar
            :src="avatarUrl"
            mode="aspectFit"
            :size="56"
            shape="round"
            custom-class="wd-cell__prefix"
            @error="handleAvatarError"
          />
        </template>
        <template #default>
          <text>{{ cardAction }}</text>
        </template>
      </wd-cell>
    </wd-cell-group>

    <wd-gap bg-color="var(--wot-filled-bottom)" />

    <wd-cell-group border>
      <AbpIconCell
        :title="t('mine.todo')"
        icon="check-circle-fill"
        icon-color="var(--wot-primary-6)"
        is-link
        @click="goToTab('/pages/home/todo/index')"
      />
      <AbpIconCell
        :title="t('mine.messageCenter')"
        icon="message"
        icon-color="var(--wot-success-main)"
        is-link
        @click="goToTab('/pages/home/message/index')"
      />
    </wd-cell-group>

    <wd-gap bg-color="var(--wot-filled-bottom)" />

    <wd-cell-group border>
      <AbpIconCell
        :title="t('mine.clearCache')"
        icon="delete"
        icon-color="var(--wot-danger-main)"
        is-link
        @click="clearCache"
      />
      <AbpIconCell
        :title="t('mine.about')"
        icon="info-circle-fill"
        icon-color="var(--wot-warning-main)"
        is-link
        :value="appVersion"
        @click="showAbout"
      />
    </wd-cell-group>

    <wd-gap bg-color="var(--wot-filled-bottom)" />

    <wd-cell-group border>
      <AbpIconCell
        :title="t('settings.title')"
        icon="settings"
        icon-color="var(--wot-primary-6)"
        is-link
        @click="goToSettings"
      />
    </wd-cell-group>

    <wd-dialog />
    <wd-toast />
  </view>
</template>
