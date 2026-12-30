<script setup lang="ts">
import { useI18n } from '@abp/i18n'
import type { AbpValidationFormSchema } from '@abp/validation'
import { computed, ref } from 'vue'
import type { AbpCrudFormField } from './types'

interface CrudFormInstance {
  validate(): Promise<{ valid: boolean }>
}

/** 创建/编辑表单弹窗，按字段配置渲染或使用默认插槽。 */
const props = withDefaults(
  defineProps<{
    /** 弹窗是否显示。 */
    modelValue: boolean
    /** 弹窗标题。 */
    title?: string
    /** 表单数据。 */
    form: Record<string, any>
    /** 表单校验规则。 */
    schema?: AbpValidationFormSchema
    /** 表单字段配置。 */
    fields?: AbpCrudFormField[]
    /** 是否正在保存。 */
    saving?: boolean
  }>(),
  {
    title: '',
    fields: () => [],
    saving: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: []
  close: []
}>()

const { t } = useI18n()
const formRef = ref<CrudFormInstance>()
const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
})
const visibleFields = computed(() =>
  props.fields.filter((field) => {
    if (typeof field.visible === 'function') {
      return field.visible(props.form)
    }
    return field.visible !== false
  }),
)

async function handleSubmit(): Promise<void> {
  const result = await formRef.value?.validate()
  if (result?.valid) {
    emit('submit')
  }
}
</script>

<template>
  <wd-popup
    v-model="visible"
    position="bottom"
    round
    safe-area-inset-bottom
    :z-index="90"
    :close-on-click-modal="!props.saving"
  >
    <view class="abp-crud-form">
      <view class="abp-crud-form__header">
        <text class="abp-crud-form__title">{{ props.title }}</text>
        <view class="abp-crud-form__close" @click="emit('close')">
          <wd-icon name="close" size="20px" color="var(--wot-text-auxiliary)" />
        </view>
      </view>
      <scroll-view scroll-y class="abp-crud-form__body">
        <wd-form
          ref="formRef"
          :model="props.form"
          :schema="props.schema"
          border
          validate-trigger="blur"
        >
          <template v-if="$slots.default">
            <slot />
          </template>
          <template v-else>
            <wd-form-item
              v-for="field in visibleFields"
              :key="field.prop"
              :title="field.title"
              :prop="field.prop"
              center
            >
              <wd-switch v-if="field.type === 'switch'" v-model="props.form[field.prop]" />
              <wd-textarea
                v-else-if="field.type === 'textarea'"
                v-model="props.form[field.prop]"
                :placeholder="field.placeholder"
              />
              <wd-input
                v-else
                v-model="props.form[field.prop]"
                type="text"
                :show-password="field.type === 'password'"
                :placeholder="field.placeholder"
                :clearable="field.clearable"
                :compact="field.compact"
                :align-right="field.alignRight"
              />
            </wd-form-item>
          </template>
        </wd-form>
      </scroll-view>
      <view class="abp-crud-form__actions">
        <wd-button
          type="primary"
          size="large"
          round
          block
          :loading="props.saving"
          :disabled="props.saving"
          @click="handleSubmit"
        >
          {{ t('components.crud.save') }}
        </wd-button>
        <view class="abp-crud-form__cancel">
          <wd-button
            size="large"
            round
            block
            variant="plain"
            :disabled="props.saving"
            @click="emit('close')"
          >
            {{ t('components.crud.cancel') }}
          </wd-button>
        </view>
      </view>
    </view>
  </wd-popup>
</template>

<style lang="scss" scoped>
.abp-crud-form {
  color: var(--wot-text-main);
  background: var(--wot-filled-oppo);
}

.abp-crud-form__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 32rpx 16rpx;
}

.abp-crud-form__title {
  font-size: 32rpx;
  font-weight: 600;
  line-height: 44rpx;
}

.abp-crud-form__close {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8rpx;
}

.abp-crud-form__body {
  box-sizing: border-box;
  height: 56vh;
}

.abp-crud-form__actions {
  padding: 20rpx 32rpx 32rpx;
}

.abp-crud-form__cancel {
  margin-top: 16rpx;
}
</style>
