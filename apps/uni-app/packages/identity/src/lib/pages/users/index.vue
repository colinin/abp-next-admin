<script setup lang="ts">
import { AbpNavbar, useAbpCrudComponent } from '@abp/components'
import { useI18n } from '@abp/i18n'
import type { AbpIdentityUserDto } from '../../models'
import { useUsers } from './use-users'
import type { AbpIdentityUserFormModel } from './user-form'

const { t } = useI18n()
const {
  canCreate,
  options,
  roleColumns,
  roleLoading,
  roleNames,
  rolePickerKey,
  roleTitle,
  roleVisible,
  submitUserRoles,
} = useUsers()
const [AbpCrudComponent, crudApi] = useAbpCrudComponent<
  AbpIdentityUserDto,
  AbpIdentityUserFormModel
>(options)
</script>

<template>
  <view class="user-page">
    <AbpNavbar :title="t('identity.users.title')" left-arrow fixed placeholder safe-area-inset-top>
      <template #right>
        <wd-button
          v-if="canCreate"
          icon="plus"
          size="small"
          variant="plain"
          :text="t('components.create')"
          @click="crudApi.openCreate"
        />
      </template>
    </AbpNavbar>

    <AbpCrudComponent />

    <wd-select-picker
      :key="rolePickerKey"
      v-model="roleNames"
      v-model:visible="roleVisible"
      :columns="roleColumns"
      :loading="roleLoading"
      :title="roleTitle"
      :filter-placeholder="t('identity.users.roleSearchPlaceholder')"
      :confirm-button-text="t('components.save')"
      :z-index="90"
      type="checkbox"
      filterable
      @confirm="submitUserRoles"
    />
  </view>
</template>

<style lang="scss" scoped>
.user-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px));
  background: var(--wot-filled-bottom);
}
</style>
