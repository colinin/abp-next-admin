<script setup lang="ts">
import { useI18n } from '@abp/i18n'
import type { AbpCrudSortDirection, AbpCrudSortOption } from './types'

/** 排序字段下拉与升序、降序、重置按钮。 */
const props = withDefaults(
  defineProps<{
    /** 当前排序字段。 */
    field: string
    /** 当前排序方向。 */
    direction: AbpCrudSortDirection
    /** 可选的排序字段。 */
    options: AbpCrudSortOption[]
    /** 排序按钮文案。 */
    title?: string
  }>(),
  {
    title: '',
  },
)

const emit = defineEmits<{
  'update:field': [value: string | number]
  'update:direction': [value: AbpCrudSortDirection]
}>()

const { t } = useI18n()

function handleFieldChange(value: string | number): void {
  emit('update:field', value)
}

function handleDirectionChange(value: AbpCrudSortDirection): void {
  emit('update:direction', value)
}
</script>

<template>
  <view class="abp-crud-sort-bar">
    <view class="abp-crud-sort-bar__field">
      <wd-drop-menu>
        <wd-drop-menu-item
          :model-value="props.field"
          :options="props.options"
          @change="handleFieldChange($event.value)"
        />
      </wd-drop-menu>
    </view>
    <view class="abp-crud-sort-bar__action">
      <wd-sort-button
        :model-value="props.direction"
        :title="props.title || t('components.sort')"
        allow-reset
        @change="handleDirectionChange($event.value)"
      />
    </view>
  </view>
</template>

<style lang="scss" scoped>
.abp-crud-sort-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 12rpx;
  background-color: var(--wot-filled-oppo);
}

.abp-crud-sort-bar__field {
  flex: 1;
  min-width: 0;
}

.abp-crud-sort-bar__field :deep(.wd-drop-menu__option) {
  text-align: left;
}

.abp-crud-sort-bar__field :deep(.wd-drop-menu__option-title) {
  justify-content: flex-start;
  width: 100%;
}

.abp-crud-sort-bar__action {
  flex-shrink: 0;
  margin-left: auto;
  padding-right: 24rpx;
}
</style>
