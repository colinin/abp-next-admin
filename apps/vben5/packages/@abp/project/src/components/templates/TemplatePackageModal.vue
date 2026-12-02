<script lang="ts" setup>
import type { TemplateDto } from '../../types/templates';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { getModalData, useNotifications } from '@abp/core';

import { useTemplatesApi } from '../../api/useTemplatesApi';

defineOptions({
  name: 'TemplatePackageModal',
});

const emit = defineEmits<{
  (event: 'change'): void;
}>();

const { toastError, toastSuccess } = useNotifications();
const { uploadPackageApi } = useTemplatesApi();

const currentTemplate = ref<TemplateDto>();
const selectedFile = ref<File>();
const uploading = ref(false);

const [Modal, modalApi] = useVbenModal<Partial<TemplateDto>>({
  class: 'w-[520px]',
  confirmText: $t('AbpProjectManagement.Upload'),
  onConfirm: onSubmit,
  onOpenChange: (isOpen) => {
    if (isOpen) {
      currentTemplate.value = getModalData<Partial<TemplateDto>>(
        modalApi,
      ) as TemplateDto;
      selectedFile.value = undefined;
    }
  },
  title: $t('AbpProjectManagement.UploadTemplatePackage'),
});

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  selectedFile.value = input.files?.[0];
}

async function onSubmit() {
  if (!currentTemplate.value?.id || !selectedFile.value) {
    toastError($t('AbpProjectManagement.Required'));
    return;
  }

  uploading.value = true;
  try {
    await uploadPackageApi(currentTemplate.value.id, selectedFile.value);
    toastSuccess($t('AbpProjectManagement.Upload'));
    emit('change');
    modalApi.close();
  } finally {
    uploading.value = false;
  }
}
</script>

<template>
  <Modal :loading="uploading">
    <div class="flex flex-col gap-3">
      <div class="text-sm text-gray-500">
        {{ $t('AbpProjectManagement.TemplatePackage') }}
      </div>
      <input
        accept=".nupkg"
        class="block w-full cursor-pointer rounded border border-gray-300 p-2 text-sm"
        type="file"
        @change="onFileChange"
      />
      <div v-if="selectedFile" class="text-sm">
        {{ selectedFile.name }}
      </div>
    </div>
  </Modal>
</template>
