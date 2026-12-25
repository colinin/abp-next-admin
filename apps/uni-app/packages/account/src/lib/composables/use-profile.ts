import { container } from '@abp/core'
import { computed, ref, watch } from 'vue'
import type { ComputedRef, Ref } from 'vue'
import type { AbpManageProfileDto } from '../services/manage-profile-state.service'
import { ABP_MANAGE_PROFILE_STATE, ABP_PROFILE } from '../tokens/account.token'

export interface UseProfileReturn {
  readonly profile: ComputedRef<AbpManageProfileDto | undefined>
  readonly loading: Ref<boolean>
  readonly avatarUrl: ComputedRef<string>
  loadProfile(force?: boolean): Promise<AbpManageProfileDto | undefined>
  handleAvatarError(): void
}

/**
 * 当前用户资料的组合式函数。
 * 优先使用 AbpManageProfileStateService 中已缓存的 profile.avatar；不存在时才并行请求
 * AbpProfileService.get() 与 getPicture()，并把头像的 tempFilePath 写入 profile.avatar。
 */
export function useProfile(defaultAvatar: string): UseProfileReturn {
  const profileService = container.resolve(ABP_PROFILE)
  const manageProfileState = container.resolve(ABP_MANAGE_PROFILE_STATE)
  const profile = manageProfileState.getProfile$()
  const loading = ref(false)
  const avatarFailed = ref(false)

  watch(profile, (next, previous) => {
    if (next?.avatar !== previous?.avatar) {
      avatarFailed.value = false
    }
  })

  const avatarUrl = computed(() => {
    if (avatarFailed.value) {
      return defaultAvatar
    }
    return profile.value?.avatar?.trim() || defaultAvatar
  })

  async function loadProfile(force = false): Promise<AbpManageProfileDto | undefined> {
    const cached = manageProfileState.getProfile()
    if (!force && cached?.avatar?.trim()) {
      return cached
    }
    if (loading.value) {
      return profile.value
    }
    loading.value = true
    try {
      const [profileResult, picture] = await Promise.all([
        profileService.get(),
        profileService.getPicture(),
      ])
      const next: AbpManageProfileDto = {
        ...profileResult,
        avatar: picture.tempFilePath,
      }
      manageProfileState.setProfile(next)
      return next
    } finally {
      loading.value = false
    }
  }

  function handleAvatarError(): void {
    avatarFailed.value = true
  }

  return { profile, loading, avatarUrl, loadProfile, handleAvatarError }
}
