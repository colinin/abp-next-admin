<script setup lang="ts">
import { useI18n } from '@abp/i18n'

/** 默认不显示总条数的底部分页栏。 */
const props = withDefaults(
  defineProps<{
    /** 当前页码。 */
    modelValue: number
    /** 数据总数。 */
    total: number
    /** 每页条数。 */
    pageSize: number
    /** 是否显示总条数。 */
    showMessage?: boolean
  }>(),
  {
    showMessage: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: number]
  change: [page: number]
}>()

const { t } = useI18n()

function handleChange(value: number): void {
  emit('update:modelValue', value)
  emit('change', value)
}
</script>

<template>
  <view class="abp-crud-pagination">
    <wd-pagination
      :model-value="props.modelValue"
      :total="props.total"
      :page-size="props.pageSize"
      :show-message="props.showMessage"
      :prev-text="t('components.crud.previous')"
      :next-text="t('components.crud.next')"
      @change="handleChange($event.value)"
    />
  </view>
</template>

<style lang="scss" scoped>
.abp-crud-pagination {
  flex-shrink: 0;
  padding: 8rpx 24rpx 24rpx;
}
</style>
