<script lang="ts" setup>
import type { ProjectDto, ProjectViewGenerateDto } from '../../types/projects';

import { reactive, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { getModalData, useNotifications } from '@abp/core';
import { Form, Input, Switch } from 'ant-design-vue';

import { useProjectsApi } from '../../api/useProjectsApi';

defineOptions({
  name: 'ProjectGenerateViewModal',
});

const emit = defineEmits<{
  (event: 'change'): void;
}>();

const FormItem = Form.Item;

const { toastError, toastSuccess } = useNotifications();
const { generateViewApi } = useProjectsApi();

const currentProject = ref<ProjectDto>();
const submitting = ref(false);
const form = reactive<ProjectViewGenerateDto>({
  entity: '',
  force: true,
  module: '',
  outputPath: '',
  url: '',
});

const [Modal, modalApi] = useVbenModal<Partial<ProjectDto>>({
  class: 'w-[600px]',
  confirmText: $t('AbpProjectManagement.GenerateFrontendCode'),
  onConfirm: onSubmit,
  onOpenChange: (isOpen) => {
    if (!isOpen) {
      return;
    }
    const project = getModalData<Partial<ProjectDto>>(modalApi);
    currentProject.value = project as ProjectDto;
    form.url = window.location.origin;
    form.module = '';
    form.entity = '';
    form.outputPath = '';
    form.force = true;
  },
  title: $t('AbpProjectManagement.GenerateFrontendCode'),
});

async function onSubmit() {
  if (!form.url || !form.module || !form.entity || !form.outputPath) {
    toastError($t('AbpProjectManagement.Required'));
    return;
  }
  if (!currentProject.value?.id) {
    return;
  }

  submitting.value = true;
  try {
    await generateViewApi(currentProject.value.id, { ...form });
    toastSuccess($t('AbpProjectManagement.GenerateViewSuccess'));
    emit('change');
    modalApi.close();
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <Modal :loading="submitting">
    <Form layout="vertical">
      <FormItem :label="$t('AbpProjectManagement.Url')" required>
        <Input
          v-model:value="form.url"
          allow-clear
          placeholder="https://localhost:44302"
        />
      </FormItem>
      <FormItem :label="$t('AbpProjectManagement.Module')" required>
        <Input v-model:value="form.module" allow-clear placeholder="shop" />
      </FormItem>
      <FormItem :label="$t('AbpProjectManagement.Entity')" required>
        <Input v-model:value="form.entity" allow-clear placeholder="Product" />
      </FormItem>
      <FormItem :label="$t('AbpProjectManagement.OutputPath')" required>
        <Input
          v-model:value="form.outputPath"
          allow-clear
          placeholder="D:/work/vben5"
        />
      </FormItem>
      <FormItem :label="$t('AbpProjectManagement.Force')">
        <Switch v-model:checked="form.force" />
      </FormItem>
    </Form>
  </Modal>
</template>
