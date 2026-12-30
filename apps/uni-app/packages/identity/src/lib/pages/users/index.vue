<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ABP_PERMISSION, container } from '@abp/core'
import { useI18n } from '@abp/i18n'
import { useDialog, useToast } from '@wot-ui/ui'
import type { AbpIdentityUserDto } from '../../models'
import { IdentityUserPermissions } from '../../permissions'
import { ABP_IDENTITY_USER } from '../../tokens'
import {
  createIdentityUserForm,
  toIdentityUserCreateInput,
  toIdentityUserUpdateInput,
  validateIdentityUserForm,
  type AbpIdentityUserFormModel,
} from './user-form'

const PAGE_SIZE = 20

type UserActionKey = 'edit' | 'toggle-active' | 'lock' | 'unlock' | 'reset-password' | 'delete'

interface UserAction {
  key: UserActionKey
  name: string
  color?: string
}

const userService = container.resolve(ABP_IDENTITY_USER)
const permissionService = container.resolve(ABP_PERMISSION)
const canCreate = permissionService.getGrantedPolicy$(IdentityUserPermissions.Create)
const canUpdate = permissionService.getGrantedPolicy$(IdentityUserPermissions.Update)
const canDelete = permissionService.getGrantedPolicy$(IdentityUserPermissions.Delete)
const canResetPassword = permissionService.getGrantedPolicy$(IdentityUserPermissions.ResetPassword)

const { t } = useI18n()
const toast = useToast()
const dialog = useDialog()
const canGoBack = ref(getCurrentPages().length > 1)

const users = ref<AbpIdentityUserDto[]>([])
const totalCount = ref(0)
const searchInput = ref('')
const queryFilter = ref('')
const loading = ref(true)
const loadingMore = ref(false)
const loadFailed = ref(false)
const loadMoreFailed = ref(false)
const actionsVisible = ref(false)
const formVisible = ref(false)
const saving = ref(false)
const operating = ref(false)
const activeUser = ref<AbpIdentityUserDto>()
const editingUser = ref<AbpIdentityUserDto>()
const form = reactive<AbpIdentityUserFormModel>(createIdentityUserForm())
let listSequence = 0

const hasMore = computed(() => users.value.length < totalCount.value)
const emptyText = computed(() =>
  queryFilter.value ? t('identity.users.emptyFiltered') : t('identity.users.empty'),
)
const activeUserTitle = computed(() => activeUser.value?.userName ?? '')
const activeUserActions = computed<UserAction[]>(() => {
  const user = activeUser.value
  if (!user) {
    return []
  }
  const actions: UserAction[] = []
  if (canUpdate.value) {
    actions.push({ key: 'edit', name: t('identity.users.actions.edit') })
    actions.push({
      key: 'toggle-active',
      name: user.isActive
        ? t('identity.users.actions.disable')
        : t('identity.users.actions.enable'),
    })
    if (isUserLocked(user)) {
      actions.push({ key: 'unlock', name: t('identity.users.actions.unlock') })
    } else {
      actions.push({
        key: 'lock',
        name: t('identity.users.actions.lock'),
        color: 'var(--wot-orange-6)',
      })
    }
  }
  if (canResetPassword.value) {
    actions.push({
      key: 'reset-password',
      name: t('identity.users.actions.resetPassword'),
    })
  }
  if (canDelete.value) {
    actions.push({
      key: 'delete',
      name: t('identity.users.actions.delete'),
      color: 'var(--wot-red-6)',
    })
  }
  return actions
})

function buildListInput(skipCount: number) {
  return {
    filter: queryFilter.value || undefined,
    sorting: 'userName',
    skipCount,
    maxResultCount: PAGE_SIZE,
  }
}

async function refreshUsers(showRefreshError = true): Promise<void> {
  const sequence = ++listSequence
  loading.value = true
  loadingMore.value = false
  loadMoreFailed.value = false
  loadFailed.value = false
  try {
    const result = await userService.getList(buildListInput(0))
    if (sequence !== listSequence) {
      return
    }
    users.value = result.items ?? []
    totalCount.value = result.totalCount ?? users.value.length
  } catch {
    if (sequence !== listSequence) {
      return
    }
    if (users.value.length === 0) {
      loadFailed.value = true
      totalCount.value = 0
    } else if (showRefreshError) {
      toast.error({ msg: t('identity.users.loadFailed') })
    }
  } finally {
    if (sequence === listSequence) {
      loading.value = false
    }
  }
}

async function loadMoreUsers(): Promise<void> {
  if (loading.value || loadingMore.value || !hasMore.value) {
    return
  }
  const sequence = listSequence
  loadingMore.value = true
  loadMoreFailed.value = false
  try {
    const result = await userService.getList(buildListInput(users.value.length))
    if (sequence !== listSequence) {
      return
    }
    const received = result.items ?? []
    const knownIds = new Set(users.value.map((user) => user.id))
    users.value = [...users.value, ...received.filter((user) => !knownIds.has(user.id))]
    totalCount.value =
      received.length === 0 ? users.value.length : (result.totalCount ?? users.value.length)
  } catch {
    if (sequence === listSequence) {
      loadMoreFailed.value = true
      toast.error({ msg: t('identity.users.loadMoreFailed') })
    }
  } finally {
    if (sequence === listSequence) {
      loadingMore.value = false
    }
  }
}

function handleSearch(): void {
  queryFilter.value = searchInput.value.trim()
  actionsVisible.value = false
  users.value = []
  totalCount.value = 0
  loadMoreFailed.value = false
  void refreshUsers()
}

function retryLoad(): void {
  void refreshUsers()
}

function handleLoadMore(): void {
  void loadMoreUsers()
}

function isUserLocked(user: AbpIdentityUserDto): boolean {
  if (!user.lockoutEnd) {
    return false
  }
  const timestamp = Date.parse(user.lockoutEnd)
  return Number.isFinite(timestamp) && timestamp > Date.now()
}

function userFullName(user: AbpIdentityUserDto): string {
  return [user.surname, user.name]
    .map((value) => value?.trim() ?? '')
    .filter(Boolean)
    .join(' ')
}

function userInitial(user: AbpIdentityUserDto): string {
  return user.userName.trim().slice(0, 1).toUpperCase() || '?'
}

function goBack(): void {
  if (canGoBack.value) {
    void uni.navigateBack()
  }
}

function openUserActions(user: AbpIdentityUserDto): void {
  if (operating.value) {
    return
  }
  activeUser.value = user
  if (activeUserActions.value.length === 0) {
    toast.info({ msg: t('identity.users.noActions') })
    return
  }
  actionsVisible.value = true
}

function handleActionSelect(event: { item: UserAction }): void {
  actionsVisible.value = false
  const user = activeUser.value
  if (!user || operating.value) {
    return
  }
  switch (event.item.key) {
    case 'edit':
      openEditUser(user)
      break
    case 'toggle-active':
      void toggleUserActive(user)
      break
    case 'lock':
      void lockUser(user)
      break
    case 'unlock':
      void unlockUser(user)
      break
    case 'reset-password':
      void resetUserPassword(user)
      break
    case 'delete':
      void deleteUser(user)
      break
  }
}

async function confirmUserAction(title: string, message: string): Promise<boolean> {
  try {
    const result = await dialog.confirm({
      title,
      msg: message,
      confirmButtonText: t('common.confirm'),
      cancelButtonText: t('common.cancel'),
    })
    return result.action === 'confirm'
  } catch {
    return false
  }
}

async function performUserOperation(
  action: () => Promise<unknown>,
  successKey: string,
): Promise<void> {
  if (operating.value) {
    return
  }
  operating.value = true
  try {
    await action()
    toast.success({ msg: t(successKey) })
    await refreshUsers(false)
  } catch {
    toast.error({ msg: t('identity.users.operationFailed') })
  } finally {
    operating.value = false
  }
}

async function toggleUserActive(user: AbpIdentityUserDto): Promise<void> {
  const enable = !user.isActive
  const confirmed = await confirmUserAction(
    t(enable ? 'identity.users.confirmEnableTitle' : 'identity.users.confirmDisableTitle'),
    t(
      enable ? 'identity.users.confirmEnableMessage' : 'identity.users.confirmDisableMessage',
      user.userName,
    ),
  )
  if (!confirmed) {
    return
  }
  const nextForm = createIdentityUserForm(user)
  nextForm.isActive = enable
  await performUserOperation(
    () => userService.update(user.id, toIdentityUserUpdateInput(nextForm, user)),
    'identity.users.updateSuccess',
  )
}

async function lockUser(user: AbpIdentityUserDto): Promise<void> {
  let result
  try {
    result = await dialog.prompt({
      title: t('identity.users.lockTitle'),
      msg: t('identity.users.lockMessage', user.userName),
      inputProps: {
        type: 'digit',
        modelValue: '15',
        placeholder: t('identity.users.lockMinutesPlaceholder'),
      },
      confirmButtonText: t('common.confirm'),
      cancelButtonText: t('common.cancel'),
    })
  } catch {
    return
  }
  if (result.action !== 'confirm') {
    return
  }
  const minutes = Number(result.value)
  if (!Number.isInteger(minutes) || minutes <= 0) {
    toast.warning({ msg: t('identity.users.lockInvalid') })
    return
  }
  await performUserOperation(
    () => userService.lock(user.id, minutes * 60),
    'identity.users.lockSuccess',
  )
}

async function unlockUser(user: AbpIdentityUserDto): Promise<void> {
  const confirmed = await confirmUserAction(
    t('identity.users.unlockTitle'),
    t('identity.users.unlockMessage', user.userName),
  )
  if (!confirmed) {
    return
  }
  await performUserOperation(() => userService.unlock(user.id), 'identity.users.unlockSuccess')
}

async function resetUserPassword(user: AbpIdentityUserDto): Promise<void> {
  let result
  try {
    result = await dialog.prompt({
      title: t('identity.users.resetPasswordTitle'),
      msg: t('identity.users.resetPasswordMessage', user.userName),
      inputProps: {
        type: 'text',
        showPassword: true,
        modelValue: '',
        placeholder: t('identity.users.newPasswordPlaceholder'),
      },
      confirmButtonText: t('common.confirm'),
      cancelButtonText: t('common.cancel'),
    })
  } catch {
    return
  }
  if (result.action !== 'confirm') {
    return
  }
  const password = String(result.value ?? '')
  if (!password) {
    toast.warning({ msg: t('identity.users.validation.passwordRequired') })
    return
  }
  await performUserOperation(
    () => userService.changePassword(user.id, { password }),
    'identity.users.resetPasswordSuccess',
  )
}

async function deleteUser(user: AbpIdentityUserDto): Promise<void> {
  const confirmed = await confirmUserAction(
    t('identity.users.deleteTitle'),
    t('identity.users.deleteMessage', user.userName),
  )
  if (!confirmed) {
    return
  }
  await performUserOperation(() => userService.delete(user.id), 'identity.users.deleteSuccess')
}

function openCreateUser(): void {
  if (saving.value || operating.value) {
    return
  }
  editingUser.value = undefined
  Object.assign(form, createIdentityUserForm())
  formVisible.value = true
}

function openEditUser(user: AbpIdentityUserDto): void {
  if (saving.value || operating.value) {
    return
  }
  editingUser.value = user
  Object.assign(form, createIdentityUserForm(user))
  formVisible.value = true
}

function closeUserForm(): void {
  if (!saving.value) {
    formVisible.value = false
  }
}

async function submitUserForm(): Promise<void> {
  if (saving.value) {
    return
  }
  const editing = editingUser.value
  const validationError = validateIdentityUserForm(form, Boolean(editing))
  if (validationError) {
    toast.warning({ msg: t(validationError) })
    return
  }
  saving.value = true
  try {
    if (editing) {
      await userService.update(editing.id, toIdentityUserUpdateInput(form, editing))
      toast.success({ msg: t('identity.users.updateSuccess') })
    } else {
      await userService.create(toIdentityUserCreateInput(form))
      toast.success({ msg: t('identity.users.createSuccess') })
    }
    formVisible.value = false
    await refreshUsers(false)
  } catch {
    toast.error({ msg: t('identity.users.saveFailed') })
  } finally {
    saving.value = false
  }
}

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
      <view class="user-list">
        <view
          v-for="user in users"
          :key="user.id"
          class="user-card"
          hover-class="user-card--hover"
          @click="openUserActions(user)"
        >
          <view class="user-card__avatar">{{ userInitial(user) }}</view>
          <view class="user-card__content">
            <view class="user-card__header">
              <text class="user-card__name">{{ user.userName }}</text>
              <wd-icon name="more" size="20px" color="var(--wot-text-auxiliary)" />
            </view>
            <text v-if="userFullName(user)" class="user-card__fullname">
              {{ userFullName(user) }}
            </text>
            <view class="user-card__tags">
              <view class="user-card__tag">
                <wd-tag :type="user.isActive ? 'success' : 'danger'" size="small" variant="light">
                  {{
                    user.isActive
                      ? t('identity.users.status.active')
                      : t('identity.users.status.inactive')
                  }}
                </wd-tag>
              </view>
              <view v-if="isUserLocked(user)" class="user-card__tag">
                <wd-tag type="warning" size="small" variant="light">
                  {{ t('identity.users.status.locked') }}
                </wd-tag>
              </view>
            </view>
            <view class="user-card__meta">
              <view class="user-card__meta-icon">
                <wd-icon name="email" size="14px" color="var(--wot-text-auxiliary)" />
              </view>
              <text class="user-card__meta-text">{{ user.email }}</text>
            </view>
            <view v-if="user.phoneNumber" class="user-card__meta">
              <view class="user-card__meta-icon">
                <wd-icon name="mobile" size="14px" color="var(--wot-text-auxiliary)" />
              </view>
              <text class="user-card__meta-text">{{ user.phoneNumber }}</text>
            </view>
          </view>
        </view>
      </view>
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

    <wd-popup
      v-model="formVisible"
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
          <view class="user-form__close" @click="closeUserForm">
            <wd-icon name="close" size="20px" color="var(--wot-text-auxiliary)" />
          </view>
        </view>
        <scroll-view scroll-y class="user-form__body">
          <wd-cell-group border>
            <wd-cell :title="t('identity.users.form.userName')" required center>
              <wd-input v-model="form.userName" compact align-right clearable />
            </wd-cell>
            <wd-cell :title="t('identity.users.form.surname')" center>
              <wd-input v-model="form.surname" compact align-right clearable />
            </wd-cell>
            <wd-cell :title="t('identity.users.form.name')" center>
              <wd-input v-model="form.name" compact align-right clearable />
            </wd-cell>
            <wd-cell :title="t('identity.users.form.email')" required center>
              <wd-input v-model="form.email" compact align-right clearable />
            </wd-cell>
            <wd-cell :title="t('identity.users.form.phoneNumber')" center>
              <wd-input v-model="form.phoneNumber" compact align-right clearable />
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
            @click="submitUserForm"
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
              @click="closeUserForm"
            >
              {{ t('common.cancel') }}
            </wd-button>
          </view>
        </view>
      </view>
    </wd-popup>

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

.user-list {
  padding: 0 24rpx;
}

.user-card {
  display: flex;
  align-items: flex-start;
  box-sizing: border-box;
  margin-bottom: 20rpx;
  padding: 24rpx;
  background: var(--wot-filled-oppo);
  border-radius: 24rpx;
}

.user-card--hover {
  background: var(--wot-filled-bottom);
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
