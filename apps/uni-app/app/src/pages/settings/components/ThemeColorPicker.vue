<script setup lang="ts">
import { computed } from 'vue'

interface ThemeColorPickerOption {
  readonly id: string
  readonly color: string
  readonly label: string
  readonly isDefault?: boolean
}

const props = defineProps<{
  modelValue: boolean
  title: string
  options: readonly ThemeColorPickerOption[]
  selectedId: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  select: [id: string]
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
})
</script>

<template>
  <wd-popup v-model="visible" position="bottom" round safe-area-inset-bottom :z-index="150">
    <view class="theme-color-picker">
      <view class="theme-color-picker__header">
        <text class="theme-color-picker__title">{{ title }}</text>
        <wd-icon
          name="close"
          size="20px"
          color="var(--wot-text-auxiliary)"
          @click="visible = false"
        />
      </view>
      <view class="theme-color-picker__grid">
        <view
          v-for="option in options"
          :key="option.id"
          class="theme-color-picker__option"
          @click="emit('select', option.id)"
        >
          <view
            class="theme-color-picker__swatch-wrap"
            :class="{ 'is-selected': selectedId === option.id }"
          >
            <view
              class="theme-color-picker__swatch"
              :class="{ 'theme-color-picker__swatch--default': option.isDefault }"
              :style="option.isDefault ? undefined : { backgroundColor: option.color }"
            >
              <view v-if="selectedId === option.id" class="theme-color-picker__selected">
                <wd-icon name="check" size="14px" color="var(--wot-primary-6)" />
              </view>
            </view>
          </view>
          <text class="theme-color-picker__label">{{ option.label }}</text>
        </view>
      </view>
    </view>
  </wd-popup>
</template>

<style lang="scss" scoped>
.theme-color-picker {
  padding: 32rpx 32rpx 24rpx;
  color: var(--wot-text-main);
  background: var(--wot-filled-oppo);

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20rpx;
  }

  &__title {
    font-size: 34rpx;
    font-weight: 500;
  }

  &__grid {
    display: flex;
    flex-wrap: wrap;
    margin: 0 -8rpx;
  }

  &__option {
    display: flex;
    flex-direction: column;
    align-items: center;
    box-sizing: border-box;
    width: 33.3333%;
    padding: 14rpx 8rpx;
  }

  &__swatch-wrap {
    box-sizing: border-box;
    width: 96rpx;
    height: 96rpx;
    padding: 6rpx;
    border: 4rpx solid transparent;
    border-radius: 50%;

    &.is-selected {
      border-color: var(--wot-text-main);
    }
  }

  &__swatch {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    border-radius: 50%;

    &--default {
      background: linear-gradient(135deg, #1c64fd 0%, #1c64fd 50%, #f7f8fa 50%, #f7f8fa 100%);
    }
  }

  &__selected {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40rpx;
    height: 40rpx;
    background: #ffffff;
    border-radius: 50%;
  }

  &__label {
    margin-top: 8rpx;
    font-size: 24rpx;
    color: var(--wot-text-secondary);
  }
}
</style>
