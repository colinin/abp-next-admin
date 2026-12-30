<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '@abp/i18n'
import type { AbpIdentityUserDto } from '../../../models'
import { isUserLocked, userFullName, userInitial } from '../user-display'

const props = defineProps<{
  item: AbpIdentityUserDto
}>()

const emit = defineEmits<{
  select: [user: AbpIdentityUserDto]
}>()

const { t } = useI18n()
const fullName = computed(() => userFullName(props.item))
const initial = computed(() => userInitial(props.item))
const locked = computed(() => isUserLocked(props.item))
</script>

<template>
  <wd-card @click="emit('select', props.item)" type="rectangle">
    <view class="user-card" @click="emit('select', props.item)">
      <view class="user-card__avatar">{{ initial }}</view>
      <view class="user-card__content">
        <view class="user-card__header">
          <text class="user-card__name">{{ props.item.userName }}</text>
          <wd-icon name="more" size="20px" color="var(--wot-text-auxiliary)" />
        </view>
        <text v-if="fullName" class="user-card__fullname">{{ fullName }}</text>
        <view class="user-card__tags">
          <view class="user-card__tag">
            <wd-tag :type="props.item.isActive ? 'success' : 'danger'" size="small" variant="light">
              {{
                props.item.isActive
                  ? t('identity.users.status.active')
                  : t('identity.users.status.inactive')
              }}
            </wd-tag>
          </view>
          <view v-if="locked" class="user-card__tag">
            <wd-tag type="warning" size="small" variant="light">
              {{ t('identity.users.status.locked') }}
            </wd-tag>
          </view>
        </view>
        <view class="user-card__meta">
          <view class="user-card__meta-icon">
            <wd-icon name="email" size="14px" color="var(--wot-text-auxiliary)" />
          </view>
          <text class="user-card__meta-text">{{ props.item.email }}</text>
        </view>
        <view v-if="props.item.phoneNumber" class="user-card__meta">
          <view class="user-card__meta-icon">
            <wd-icon name="mobile" size="14px" color="var(--wot-text-auxiliary)" />
          </view>
          <text class="user-card__meta-text">{{ props.item.phoneNumber }}</text>
        </view>
      </view>
    </view>
  </wd-card>
</template>

<style lang="scss" scoped>
.user-card {
  display: flex;
  align-items: flex-start;
}

.user-card__avatar {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 84rpx;
  height: 84rpx;
  margin-right: 20rpx;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--wot-text-white);
  background: var(--wot-primary-6);
  border-radius: 50%;
}

.user-card__content {
  flex: 1;
  min-width: 0;
}

.user-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.user-card__name {
  flex: 1;
  min-width: 0;
  margin-right: 12rpx;
  overflow: hidden;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 42rpx;
  color: var(--wot-text-main);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-card__fullname {
  display: block;
  margin-top: 4rpx;
  overflow: hidden;
  font-size: 26rpx;
  line-height: 36rpx;
  color: var(--wot-text-secondary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-card__tags {
  display: flex;
  align-items: center;
  margin-top: 10rpx;
}

.user-card__tag {
  margin-right: 8rpx;
}

.user-card__meta {
  display: flex;
  align-items: center;
  margin-top: 10rpx;
}

.user-card__meta-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  margin-right: 8rpx;
}

.user-card__meta-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: 24rpx;
  line-height: 34rpx;
  color: var(--wot-text-auxiliary);
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
