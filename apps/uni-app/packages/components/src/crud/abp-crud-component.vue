<script setup lang="ts">
import { useI18n } from '@abp/i18n'
import type { Component } from 'vue'
import AbpCrudListLayout from './abp-crud-list-layout.vue'
import type { AbpCrudItemAction } from './types'
import type { AbpCrudApi } from './use-abp-crud-component'

/** 由 useAbpCrudComponent 渲染的完整 CRUD 页面内容。 */
const props = defineProps<{
  api: AbpCrudApi<any, any, any>
  itemComponent?: Component
  itemKey?: string
  itemLabel?: (item: any, index: number) => string
  itemSelect: (item: any) => void
  toastSelector: string
  dialogSelector: string
}>()

const { t } = useI18n()
const {
  activeActions,
  activeItemTitle,
  actionsVisible,
  changePage,
  closeForm,
  currentPage,
  emptyText,
  form,
  formFields,
  formSchema,
  formTitle,
  formVisible,
  handleAction,
  items,
  loadFailed,
  loading,
  pageSize,
  retryLoad,
  saving,
  search,
  searchInput,
  searchPlaceholder,
  setSortDirection,
  setSortField,
  sortDirection,
  sortField,
  sortOptions,
  submitForm,
  totalCount,
} = props.api

/** 把底部操作面板的选择交给 CRUD API。 */
function handleActionSelect(event: { item: AbpCrudItemAction }): void {
  void handleAction(event.item)
}
</script>

<template>
  <view class="abp-crud-component">
    <!-- 默认渲染搜索、排序、列表、分页和表单弹窗，插槽可局部覆盖。 -->
    <AbpCrudListLayout
      v-model:search="searchInput"
      :search-placeholder="searchPlaceholder"
      :sort-field="sortField"
      :sort-direction="sortDirection"
      :sort-options="sortOptions"
      :items="items"
      :loading="loading"
      :load-failed="loadFailed"
      :empty-text="emptyText"
      :item-component="props.itemComponent"
      :item-key="props.itemKey"
      :item-label="props.itemLabel"
      :current-page="currentPage"
      :total="totalCount"
      :page-size="pageSize"
      :form="form"
      :form-title="formTitle"
      :form-fields="formFields"
      :form-schema="formSchema"
      :form-visible="formVisible"
      :saving="saving"
      @search="search"
      @update:sort-field="setSortField"
      @update:sort-direction="setSortDirection"
      @retry="retryLoad"
      @item-select="props.itemSelect"
      @page-change="changePage"
      @update:form-visible="closeForm"
      @submit="submitForm"
      @close="closeForm"
    >
      <template v-for="(_, name) in $slots" :key="name" #[name]="slotProps">
        <slot :name="name" v-bind="slotProps ?? {}" />
      </template>
    </AbpCrudListLayout>

    <!-- 条目操作由传入的 item-actions 和 on-item-action 驱动。 -->
    <wd-action-sheet
      v-model="actionsVisible"
      :title="activeItemTitle"
      :actions="activeActions"
      :cancel-text="t('components.crud.cancel')"
      :z-index="90"
      @select="handleActionSelect"
    />
    <wd-dialog :selector="props.dialogSelector" />
    <wd-toast :selector="props.toastSelector" />
  </view>
</template>

<style lang="scss" scoped>
.abp-crud-component {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}
</style>
