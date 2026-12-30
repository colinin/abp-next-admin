<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '@abp/i18n'
import type { AbpIdentityUserDto } from '../../../models'
import type { AbpIdentityUserFormModel } from '../user-form'

const props = defineProps<{
  modelValue: boolean
  editingUser?: AbpIdentityUserDto
  saving: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: []
  close: []
}>()

const form = defineModel<AbpIdentityUserFormModel>('form', { required: true })
const { t } = useI18n()
const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
})
</script>

<template>
  <wd-popup
    v-model="visible"
    position="bottom"
    round
    safe-area-inset-bottom
    :z-index="90"
    :close-on-click-modal="!saving"
  >
    <view class="user-form">
      <view class="user-form__header">
        <text class="user-form__title">
          {{ editingUser ? t('identity.users.editTitle') : t('identity.users.createTitle') }}
        </text>
        <view class="user-form__close" @click="emit('close')">
          <wd-icon name="close" size="20px" color="var(--wot-text-auxiliary)" />
        </view>
      </view>
      <scroll-view scroll-y class="user-form__body">
        <wd-cell-group border>
          <wd-cell :title="t('identity.users.form.userName')" required center>
            <wd-input v-model="form.userName" compact align-right clearable />
          </wd-cell>
          <wd-cell :title="t('identity.users.form.email')" required center>
            <wd-input v-model="form.email" compact align-right clearable />
          </wd-cell>
          <wd-cell :title="t('identity.users.form.phoneNumber')" center>
            <wd-input v-model="form.phoneNumber" compact align-right clearable />
          </wd-cell>
          <wd-cell :title="t('identity.users.form.surname')" center>
            <wd-input v-model="form.surname" compact align-right clearable />
          </wd-cell>
          <wd-cell :title="t('identity.users.form.name')" center>
            <wd-input v-model="form.name" compact align-right clearable />
          </wd-cell>
          <wd-cell v-if="!editingUser" :title="t('identity.users.form.password')" required center>
            <wd-input
              v-model="form.password"
              type="text"
              show-password
              compact
              align-right
              clearable
              :placeholder="t('identity.users.passwordPlaceholder')"
            />
          </wd-cell>
          <wd-cell :title="t('identity.users.form.isActive')" center>
            <wd-switch v-model="form.isActive" />
          </wd-cell>
          <wd-cell :title="t('identity.users.form.lockoutEnabled')" center>
            <wd-switch v-model="form.lockoutEnabled" />
          </wd-cell>
        </wd-cell-group>
      </scroll-view>
      <view class="user-form__actions">
        <wd-button
          type="primary"
          size="large"
          round
          block
          :loading="saving"
          :disabled="saving"
          @click="emit('submit')"
        >
          {{ t('identity.users.save') }}
        </wd-button>
        <view class="user-form__cancel">
          <wd-button
            size="large"
            round
            block
            variant="plain"
            :disabled="saving"
            @click="emit('close')"
          >
            {{ t('common.cancel') }}
          </wd-button>
        </view>
      </view>
    </view>
  </wd-popup>
</template>

<style lang="scss" scoped>
.user-form {
  color: var(--wot-text-main);
  background: var(--wot-filled-oppo);
}

.user-form__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 32rpx 16rpx;
}

.user-form__title {
  font-size: 32rpx;
  font-weight: 600;
  line-height: 44rpx;
}

.user-form__close {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8rpx;
}

.user-form__body {
  box-sizing: border-box;
  height: 56vh;
}

.user-form__actions {
  padding: 20rpx 32rpx 32rpx;
}

.user-form__cancel {
  margin-top: 16rpx;
}
</style>
