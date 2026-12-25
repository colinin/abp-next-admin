<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDialog } from '@wot-ui/ui'
import { useNativeTheme, useTheme, type ThemePreference } from '@/hooks/useTheme'

definePage({
  style: {
    navigationBarTitleText: '设置',
  },
})

const dialog = useDialog()
const { theme, themePreference, setThemePreference } = useTheme()
useNativeTheme()

const themeOptions: Array<{ label: string; value: ThemePreference }> = [
  { label: '浅色', value: 'light' },
  { label: '深色', value: 'dark' },
  { label: '跟随系统', value: 'system' },
]
const themeLabels: Record<ThemePreference, string> = {
  light: '浅色',
  dark: '深色',
  system: '跟随系统',
}

const themeLabel = computed(() => themeLabels[themePreference.value])
const effectiveThemeLabel = computed(() => (theme.value === 'dark' ? '深色模式' : '浅色模式'))
const themePickerVisible = ref(false)
const themePickerValue = ref<(string | number)[]>([themePreference.value])

function openThemePicker(): void {
  themePickerValue.value = [themePreference.value]
  themePickerVisible.value = true
}

function readThemePreference(value: string | number | undefined): ThemePreference | null {
  if (value === 'light' || value === 'dark' || value === 'system') {
    return value
  }
  return null
}

async function handleThemePicked(event: { value: (string | number)[] }): Promise<void> {
  const nextPreference = readThemePreference(event.value[0])
  if (!nextPreference || nextPreference === themePreference.value) {
    return
  }
  const nextName = themeLabels[nextPreference]
  try {
    const result = await dialog.confirm({
      title: '切换主题',
      msg:
        nextPreference === 'system'
          ? '确认切换为跟随系统主题吗？'
          : `确认切换为${nextName}模式吗？`,
      confirmButtonText: '确认切换',
      cancelButtonText: '取消',
    })
    if (result.action === 'confirm') {
      setThemePreference(nextPreference)
    }
  } catch {
    // 取消或关闭确认弹窗时保持原主题。
  }
}
</script>

<template>
  <view>
    <wd-cell-group :border="false">
      <wd-cell
        title="主题"
        :value="themeLabel"
        :label="`当前显示：${effectiveThemeLabel}`"
        is-link
        @click="openThemePicker"
      />
    </wd-cell-group>
    <wd-picker
      v-model:visible="themePickerVisible"
      v-model="themePickerValue"
      title="选择主题"
      cancel-button-text="取消"
      confirm-button-text="确定"
      :columns="themeOptions"
      @confirm="handleThemePicked"
    />
    <wd-dialog />
  </view>
</template>
