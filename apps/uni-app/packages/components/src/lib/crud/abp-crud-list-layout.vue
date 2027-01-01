<script setup lang="ts" generic="TItem">
import { useI18n } from '@abp/i18n'
import type { AbpValidationFormSchema } from '@abp/validation'
import { computed } from 'vue'
import type { Component } from 'vue'
import AbpCrudFormPopup from './abp-crud-form-popup.vue'
import AbpCrudPagination from './abp-crud-pagination.vue'
import AbpCrudSortBar from './abp-crud-sort-bar.vue'
import type {
  AbpCrudFormField,
  AbpCrudSortDirection,
  AbpCrudSortOption,
} from './types'

/** 默认渲染搜索、排序、列表、分页和表单弹窗的 CRUD 布局。 */
const props = withDefaults(
  defineProps<{
    /** 搜索关键字。 */
    search?: string
    /** 搜索框占位文案。 */
    searchPlaceholder?: string
    /** 排序字段。 */
    sortField?: string
    /** 排序方向。 */
    sortDirection?: AbpCrudSortDirection
    /** 可选排序字段。 */
    sortOptions?: AbpCrudSortOption[]
    /** 当前页列表数据。 */
    items?: TItem[]
    /** 是否正在加载。 */
    loading?: boolean
    /** 首次加载是否失败。 */
    loadFailed?: boolean
    /** 空状态文案。 */
    emptyText?: string
    /** 列表项的主键字段。 */
    itemKey?: string
    /** 列表项的显示文本。 */
    itemLabel?: (item: TItem, index: number) => string
    /** 列表项的卡片组件。 */
    itemComponent?: Component
    /** 当前页码。 */
    currentPage?: number
    /** 数据总数。 */
    total?: number
    /** 每页条数。 */
    pageSize?: number
    /** 表单数据。 */
    form?: Record<string, any>
    /** 表单弹窗是否显示。 */
    formVisible?: boolean
    /** 表单弹窗标题。 */
    formTitle?: string
    /** 表单字段配置。 */
    formFields?: AbpCrudFormField[]
    /** 表单校验规则。 */
    formSchema?: AbpValidationFormSchema
    /** 是否正在保存。 */
    saving?: boolean
  }>(),
  {
    search: '',
    searchPlaceholder: '',
    sortField: '',
    sortDirection: 0,
    sortOptions: () => [],
    items: () => [],
    loading: false,
    loadFailed: false,
    emptyText: '',
    itemKey: 'id',
    currentPage: 1,
    total: 0,
    pageSize: 10,
    formVisible: false,
    formTitle: '',
    formFields: () => [],
    saving: false,
  },
)

const emit = defineEmits<{
  'update:search': [value: string]
  search: []
  'update:sortField': [value: string | number]
  'update:sortDirection': [value: AbpCrudSortDirection]
  retry: []
  itemSelect: [item: TItem]
  'update:currentPage': [value: number]
  pageChange: [page: number]
  'update:formVisible': [value: boolean]
  submit: []
  close: []
}>()

const { t } = useI18n()
const formVisibleModel = computed({
  get: () => props.formVisible,
  set: (value: boolean) => emit('update:formVisible', value),
})

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getItemKey(item: TItem, index: number): string | number {
  if (isRecord(item) && props.itemKey in item) {
    const key = item[props.itemKey]
    if (typeof key === 'string' || typeof key === 'number') {
      return key
    }
  }
  return index
}

function getItemLabel(item: TItem, index: number): string {
  if (props.itemLabel) {
    return props.itemLabel(item, index)
  }
  if (isRecord(item)) {
    for (const key of ['name', 'title', 'userName', 'displayName']) {
      const value = item[key]
      if (typeof value === 'string' && value) {
        return value
      }
    }
  } else if (typeof item === 'string' || typeof item === 'number') {
    return String(item)
  }
  return `#${index + 1}`
}

function handleSearchInput(value: string): void {
  emit('update:search', value)
}

function handleSortFieldChange(value: string | number): void {
  emit('update:sortField', value)
}

function handleSortDirectionChange(value: AbpCrudSortDirection): void {
  emit('update:sortDirection', value)
}

function handleItemSelect(item: TItem): void {
  emit('itemSelect', item)
}

function handlePageChange(page: number): void {
  emit('update:currentPage', page)
  emit('pageChange', page)
}
</script>

<template>
  <view class="abp-crud-list-layout">
    <view class="abp-crud-list-layout__search">
      <slot name="search">
        <wd-search
          :model-value="props.search"
          hide-cancel
          :placeholder="props.searchPlaceholder"
          @update:model-value="handleSearchInput"
          @search="emit('search')"
          @clear="emit('search')"
        />
      </slot>
    </view>

    <view
      v-if="$slots.toolbar || props.sortOptions.length > 0"
      class="abp-crud-list-layout__toolbar"
    >
      <slot name="toolbar">
        <AbpCrudSortBar
          :field="props.sortField"
          :direction="props.sortDirection"
          :options="props.sortOptions"
          @update:field="handleSortFieldChange"
          @update:direction="handleSortDirectionChange"
        />
      </slot>
    </view>

    <view class="abp-crud-list-layout__body">
      <scroll-view scroll-y class="abp-crud-list-layout__scroll">
        <slot>
          <view v-if="props.loading && props.items.length === 0" class="abp-crud-list-layout__state">
            <wd-loading :text="t('components.loading')" />
          </view>
          <view v-else-if="props.loadFailed" class="abp-crud-list-layout__state">
            <wd-empty :tip="t('components.loadFailed')">
              <template #bottom>
                <wd-gap :height="20" />
                <wd-button type="primary" size="small" variant="plain" @click="emit('retry')">
                  {{ t('components.retry') }}
                </wd-button>
              </template>
            </wd-empty>
          </view>
          <view v-else-if="props.items.length === 0" class="abp-crud-list-layout__state">
            <wd-empty :tip="props.emptyText || t('components.empty')" />
          </view>
          <template v-else-if="props.itemComponent">
            <component
              :is="props.itemComponent"
              v-for="(item, index) in props.items"
              class="abp-crud-list-layout__component"
              :key="getItemKey(item, index)"
              :item="item"
              @select="handleItemSelect(item)"
            />
          </template>
          <template v-else>
            <wd-card
              v-for="(item, index) in props.items"
              :key="getItemKey(item, index)"
              class="abp-crud-list-layout__default-card"
              @click="handleItemSelect(item)"
            >
              <wd-text :text="getItemLabel(item, index)" />
            </wd-card>
          </template>
        </slot>
      </scroll-view>
    </view>

    <view v-if="$slots.footer || props.items.length > 0" class="abp-crud-list-layout__footer">
      <slot name="footer">
        <AbpCrudPagination
          :model-value="props.currentPage"
          :total="props.total"
          :page-size="props.pageSize"
          @change="handlePageChange"
        />
      </slot>
    </view>

    <AbpCrudFormPopup
      v-if="props.form"
      v-model="formVisibleModel"
      :title="props.formTitle"
      :form="props.form"
      :schema="props.formSchema"
      :fields="props.formFields"
      :saving="props.saving"
      @submit="emit('submit')"
      @close="emit('close')"
    />
  </view>
</template>

<style lang="scss" scoped>
.abp-crud-list-layout {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.abp-crud-list-layout__search {
  flex-shrink: 0;
  padding: 16rpx 16rpx 0;
}

.abp-crud-list-layout__toolbar {
  padding: 0 16rpx;
}

.abp-crud-list-layout__toolbar,
.abp-crud-list-layout__footer {
  flex-shrink: 0;
}

.abp-crud-list-layout__body {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.abp-crud-list-layout__scroll {
  height: 100%;
}

.abp-crud-list-layout__state {
  padding-top: 120rpx;
}

.abp-crud-list-layout__component {
  margin: 16rpx 16rpx 0;
}

.abp-crud-list-layout__default-card {
  margin-top: 16rpx;
}

/* 卡片之间使用顶部间距，移除 Wot 卡片自带的底部 margin。 */
.abp-crud-list-layout__scroll :deep(.wd-card) {
  margin-bottom: 0;
}
</style>
