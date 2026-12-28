import { computed, reactive, ref } from 'vue'
import { useToast } from '@wot-ui/ui'
import { ABP_MANAGE_PROFILE_STATE, ABP_PROFILE, type AbpManageProfileDto } from '@abp/account'
import { ABP_CONFIG_STATE, container } from '@abp/core'
import { useI18n } from '@abp/i18n'

interface ProfileEditForm {
  userName: string
  email: string
  phoneNumber: string
  surname: string
  name: string
  concurrencyStamp?: string
}

function optionalValue(value: string): string | undefined {
  const trimmed = value.trim()
  return trimmed || undefined
}

export function useProfileEdit() {
  const toast = useToast()
  const { t } = useI18n()
  const configState = container.resolve(ABP_CONFIG_STATE)
  const profileService = container.resolve(ABP_PROFILE)
  const manageProfileState = container.resolve(ABP_MANAGE_PROFILE_STATE)

  const editing = ref(false)
  const saving = ref(false)
  const form = reactive<ProfileEditForm>({
    userName: '',
    email: '',
    phoneNumber: '',
    surname: '',
    name: '',
    concurrencyStamp: undefined,
  })

  const canEditUserName = computed(
    () =>
      configState.getSetting('Abp.Identity.User.IsUserNameUpdateEnabled')?.toLowerCase() === 'true',
  )
  const canEditEmail = computed(
    () =>
      configState.getSetting('Abp.Identity.User.IsEmailUpdateEnabled')?.toLowerCase() === 'true',
  )

  function startEdit(profile: AbpManageProfileDto | undefined): void {
    if (!profile || saving.value) {
      return
    }
    form.userName = profile.userName ?? ''
    form.email = profile.email ?? ''
    form.phoneNumber = profile.phoneNumber ?? ''
    form.surname = profile.surname ?? ''
    form.name = profile.name ?? ''
    form.concurrencyStamp = profile.concurrencyStamp
    editing.value = true
  }

  function cancelEdit(): void {
    if (!saving.value) {
      editing.value = false
    }
  }

  async function saveEdit(): Promise<void> {
    if (saving.value) {
      return
    }
    const userName = form.userName.trim()
    const email = form.email.trim()
    if (canEditUserName.value && !userName) {
      toast.error({ msg: t('profile.userNameRequired'), duration: 1800 })
      return
    }
    if (canEditEmail.value && !email) {
      toast.error({ msg: t('profile.emailRequired'), duration: 1800 })
      return
    }

    saving.value = true
    try {
      const updated = await profileService.update({
        userName,
        email: optionalValue(email),
        phoneNumber: optionalValue(form.phoneNumber),
        surname: optionalValue(form.surname),
        name: optionalValue(form.name),
        concurrencyStamp: form.concurrencyStamp,
      })
      manageProfileState.setProfile({
        ...updated,
        avatar: manageProfileState.getProfile()?.avatar,
      })
      editing.value = false
      toast.success({ msg: t('profile.saveSuccess'), duration: 1600 })
    } catch {
      toast.error({ msg: t('profile.saveFailed'), duration: 1800 })
    } finally {
      saving.value = false
    }
  }

  return {
    editing,
    saving,
    form,
    canEditUserName,
    canEditEmail,
    startEdit,
    cancelEdit,
    saveEdit,
  }
}
