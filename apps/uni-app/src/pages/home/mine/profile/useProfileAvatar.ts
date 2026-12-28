import { ref } from 'vue'
import { useToast } from '@wot-ui/ui'
import { ABP_PROFILE } from '@abp/account'
import { container } from '@abp/core'
import { useI18n } from '@abp/i18n'

interface AvatarCropResult {
  tempFilePath: string
}

export function useProfileAvatar(refreshProfile: () => Promise<unknown>) {
  const toast = useToast()
  const { t } = useI18n()
  const profileService = container.resolve(ABP_PROFILE)

  const cropperVisible = ref(false)
  const cropperSource = ref('')
  const avatarUploading = ref(false)

  function chooseAvatar(): void {
    if (avatarUploading.value) {
      return
    }
    uni.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (result) => {
        const filePath = result.tempFilePaths[0]
        if (!filePath) {
          return
        }
        cropperSource.value = filePath
        cropperVisible.value = true
      },
    })
  }

  async function handleAvatarCrop(result: AvatarCropResult): Promise<void> {
    if (avatarUploading.value || !result.tempFilePath) {
      return
    }
    avatarUploading.value = true
    try {
      await profileService.changePicture(result.tempFilePath)
      await refreshProfile()
      toast.success({ msg: t('profile.avatarUpdateSuccess'), duration: 1600 })
    } catch {
      toast.error({ msg: t('profile.avatarUpdateFailed'), duration: 1800 })
    } finally {
      avatarUploading.value = false
      cropperVisible.value = false
      cropperSource.value = ''
    }
  }

  return {
    cropperVisible,
    cropperSource,
    avatarUploading,
    chooseAvatar,
    handleAvatarCrop,
  }
}
