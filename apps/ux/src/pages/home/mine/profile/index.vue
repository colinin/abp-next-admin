<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { useToast } from '@wot-ui/ui'
import { useProfile } from '@abp/account'
import { useNativeTheme } from '@/hooks/useTheme'
import defaultAvatar from '@img/default-avatar.png'

definePage({
  style: {
    navigationBarTitleText: '个人资料',
  },
})

const toast = useToast()
const { profile, loading, avatarUrl, loadProfile, handleAvatarError } = useProfile(defaultAvatar)
useNativeTheme()

function display(value?: string): string {
  if (value?.trim()) {
    return value.trim()
  }
  return loading.value ? '加载中…' : '未设置'
}

async function refreshProfile(): Promise<void> {
  try {
    await loadProfile()
  } catch {
    toast.error({ msg: '获取个人资料失败，请稍后重试', duration: 1800 })
  }
}

onShow(() => {
  void refreshProfile()
})
</script>

<template>
  <view>
    <wd-cell-group :border="false">
      <wd-cell title="头像" is-link center>
        <wd-avatar
          :src="avatarUrl"
          mode="aspectFit"
          :size="40"
          shape="round"
          @error="handleAvatarError"
        />
      </wd-cell>
      <wd-cell title="用户名" :value="display(profile?.userName)" />
      <wd-cell title="电子邮件" :value="display(profile?.email)" />
      <wd-cell title="手机号码" :value="display(profile?.phoneNumber)" />
      <wd-cell title="姓氏" :value="display(profile?.surname)" />
      <wd-cell title="名称" :value="display(profile?.name)" />
    </wd-cell-group>

    <wd-toast />
  </view>
</template>
