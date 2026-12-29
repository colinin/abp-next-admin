<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useToast } from '@wot-ui/ui'
import { useI18n } from '@abp/i18n'
import { useMySubscriptions, type AbpNotificationSubscriptionItem } from '@abp/notifications'
import { useNavbarBack } from '@/hooks/useNavbarBack'

definePage({ type: 'home' })

const { canGoBack, goBack } = useNavbarBack()
const { t } = useI18n()
const toast = useToast()
const {
  providers,
  loading,
  error,
  activeProvider,
  visibleGroups,
  refresh,
  toggle,
  isSubscribed,
  isPending,
} = useMySubscriptions()

const expandedGroups = ref<string[]>([])
const providerPickerVisible = ref(false)
const providerPickerValue = ref<(string | number)[]>([])
const loadFailed = computed(() => Boolean(error.value))
const providerOptions = computed(() => {
  if (providers.value.length === 0) {
    return [
      {
        label: t('settings.notifications.allProviders'),
        value: '__all__',
      },
    ]
  }
  return providers.value.map((provider) => ({
    label: provider.name || provider.value,
    value: provider.value,
  }))
})
const activeProviderLabel = computed(() => {
  if (providers.value.length === 0) {
    return t('settings.notifications.allProviders')
  }
  return (
    providers.value.find((provider) => provider.value === activeProvider.value)?.name ||
    activeProvider.value
  )
})

async function loadSubscriptions(): Promise<void> {
  try {
    await refresh()
  } catch {
    // The error state is rendered from the composable.
  }
}

function openProviderPicker(): void {
  providerPickerValue.value = [providers.value.length > 0 ? activeProvider.value : '__all__']
  providerPickerVisible.value = true
}

function handleProviderPicked(event: { value: (string | number)[] }): void {
  if (providers.value.length === 0) {
    activeProvider.value = ''
    return
  }
  const providerName = event.value[0]
  if (typeof providerName !== 'string' || !providerName || providerName === activeProvider.value) {
    return
  }
  activeProvider.value = providerName
  expandedGroups.value = []
}

async function handleSubscriptionChange(
  notification: AbpNotificationSubscriptionItem,
  checked: boolean,
): Promise<void> {
  try {
    await toggle(notification, activeProvider.value, checked)
    toast.success({ msg: t('settings.notifications.saveSuccess') })
  } catch {
    toast.error({ msg: t('settings.notifications.saveFailed') })
  }
}

onShow(() => {
  void loadSubscriptions()
})
</script>

<template>
  <view>
    <wd-navbar
      :title="t('settings.notifications')"
      :left-arrow="canGoBack"
      safe-area-inset-top
      @click-left="goBack"
    />

    <template v-if="loading">
      <wd-gap :height="120" />
      <wd-loading :text="t('settings.notifications.loading')" />
    </template>
    <template v-else-if="loadFailed">
      <wd-gap :height="80" />
      <wd-empty :tip="t('settings.notifications.loadFailed')">
        <template #bottom>
          <wd-gap :height="20" />
          <wd-button type="primary" size="small" variant="plain" @click="loadSubscriptions">
            {{ t('settings.notifications.retry') }}
          </wd-button>
        </template>
      </wd-empty>
    </template>
    <template v-else>
      <wd-cell-group border>
        <wd-cell
          :title="t('settings.notifications.channel')"
          :value="activeProviderLabel"
          is-link
          @click="openProviderPicker"
        />
      </wd-cell-group>
      <wd-gap :height="12" />
      <template v-if="visibleGroups.length === 0">
        <wd-gap :height="80" />
        <wd-empty :tip="t('settings.notifications.empty')" />
      </template>
      <wd-collapse v-else v-model="expandedGroups">
        <wd-collapse-item
          v-for="group in visibleGroups"
          :key="group.name"
          :name="group.name"
          :title="group.displayName"
        >
          <wd-cell-group :border="false">
            <wd-cell
              v-for="notification in group.notifications"
              :key="notification.name"
              :title="notification.displayName"
              :label="notification.description"
              center
            >
              <wd-switch
                :model-value="isSubscribed(notification.name, activeProvider)"
                :loading="isPending(notification.name, activeProvider)"
                @change="handleSubscriptionChange(notification, Boolean($event.value))"
              />
            </wd-cell>
          </wd-cell-group>
        </wd-collapse-item>
      </wd-collapse>
    </template>

    <wd-picker
      v-model:visible="providerPickerVisible"
      v-model="providerPickerValue"
      :title="t('settings.notifications.channelPickerTitle')"
      :cancel-button-text="t('common.cancel')"
      :confirm-button-text="t('common.confirm')"
      :columns="providerOptions"
      @confirm="handleProviderPicked"
    />
    <wd-toast />
  </view>
</template>
