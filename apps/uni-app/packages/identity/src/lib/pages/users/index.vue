<script setup lang="ts">
import { onMounted } from 'vue'
import { useI18n } from '@abp/i18n'
import { useDialog, useToast } from '@wot-ui/ui'
import UserCard from './components/UserCard.vue'
import UserFormPopup from './components/UserFormPopup.vue'
import { useUsers } from './use-users'

const { t } = useI18n()
const toast = useToast()
const dialog = useDialog()
const {
  actionsVisible,
  activeUserActions,
  activeUserTitle,
  canCreate,
  canGoBack,
  closeUserForm,
  editingUser,
  emptyText,
  form,
  formVisible,
  goBack,
  handleActionSelect,
  handleLoadMore,
  handleSearch,
  hasMore,
  loadFailed,
  loading,
  loadingMore,
  loadMoreFailed,
  openCreateUser,
  openUserActions,
  refreshUsers,
  retryLoad,
  saving,
  searchInput,
  submitUserForm,
  totalCount,
  users,
} = useUsers({ toast, dialog })

onMounted(() => {
  void refreshUsers()
})
</script>

<template>
  <view class="user-page">
    <wd-navbar
      :title="t('identity.users.title')"
      :left-arrow="canGoBack"
      fixed
      placeholder
      safe-area-inset-top
      @click-left="goBack"
    >
      <template #right>
        <wd-button
          v-if="canCreate"
          icon="plus"
          size="small"
          variant="plain"
          :text="t('identity.users.create')"
          @click="openCreateUser"
        />
      </template>
    </wd-navbar>

    <view class="user-search">
      <wd-search
        v-model="searchInput"
        hide-cancel
        :placeholder="t('identity.users.searchPlaceholder')"
        @search="handleSearch"
        @clear="handleSearch"
      />
    </view>

    <view v-if="!loadFailed && !(loading && users.length === 0)" class="user-summary">
      <text class="user-summary__text">{{ t('identity.users.total', totalCount) }}</text>
    </view>

    <view v-if="loading && users.length === 0" class="user-state">
      <wd-loading :text="t('identity.users.loading')" />
    </view>
    <view v-else-if="loadFailed" class="user-state">
      <wd-empty :tip="t('identity.users.loadFailed')">
        <template #bottom>
          <wd-gap :height="20" />
          <wd-button type="primary" size="small" variant="plain" @click="retryLoad">
            {{ t('identity.users.retry') }}
          </wd-button>
        </template>
      </wd-empty>
    </view>
    <view v-else-if="users.length === 0" class="user-empty">
      <wd-empty :tip="emptyText" />
    </view>
    <template v-else>
      <UserCard v-for="user in users" :key="user.id" :user="user" @select="openUserActions" />
      <view class="user-loadmore">
        <wd-button
          v-if="hasMore"
          size="small"
          variant="plain"
          :loading="loadingMore"
          :disabled="loadingMore"
          @click="handleLoadMore"
        >
          {{ loadMoreFailed ? t('identity.users.retry') : t('identity.users.loadMore') }}
        </wd-button>
        <text v-else class="user-loadmore__finished">
          {{ t('identity.users.noMore') }}
        </text>
      </view>
    </template>

    <wd-action-sheet
      v-model="actionsVisible"
      :title="activeUserTitle"
      :actions="activeUserActions"
      :cancel-text="t('common.cancel')"
      :z-index="90"
      @select="handleActionSelect"
    />

    <UserFormPopup
      v-model="formVisible"
      v-model:form="form"
      :editing-user="editingUser"
      :saving="saving"
      @submit="submitUserForm"
      @close="closeUserForm"
    />

    <wd-dialog />
    <wd-toast />
  </view>
</template>

<style lang="scss" scoped>
.user-page {
  min-height: calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px));
  padding-bottom: 40rpx;
  background: var(--wot-filled-bottom);
}

.user-search {
  padding: 16rpx 24rpx 0;
}

.user-summary {
  padding: 4rpx 32rpx 16rpx;
}

.user-summary__text {
  font-size: 24rpx;
  color: var(--wot-text-auxiliary);
}

.user-state,
.user-empty {
  padding-top: 120rpx;
}

.user-loadmore {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8rpx 0 24rpx;
}

.user-loadmore__finished {
  font-size: 24rpx;
  color: var(--wot-text-auxiliary);
}
</style>
