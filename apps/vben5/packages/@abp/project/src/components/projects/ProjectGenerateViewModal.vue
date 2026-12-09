<script lang="ts" setup>
import type { ProjectDto, ProjectViewGenerateDto } from '../../types/projects';

import { nextTick, reactive, ref } from 'vue';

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
const logs = ref<string[]>([]);
const logContainer = ref<HTMLElement>();
const started = ref(false);
let abortController: AbortController | undefined;
const form = reactive<ProjectViewGenerateDto>({
  entity: '',
  force: true,
  module: '',
  outputPath: '',
  url: '',
});

async function appendLine(message: string) {
  logs.value.push(message);
  await nextTick();
  if (logContainer.value) {
    logContainer.value.scrollTop = logContainer.value.scrollHeight;
  }
}

async function onSubmit() {
  if (!form.url || !form.module || !form.entity) {
    toastError($t('AbpProjectManagement.Required'));
    return;
  }
  if (!currentProject.value?.id) {
    return;
  }

  logs.value = [];
  started.value = true;
  abortController = new AbortController();

  modalApi.setState({
    showConfirmButton: false,
    title: $t('AbpProjectManagement.GenerateFrontendCode'),
  });

  try {
    let failed = false;
    await generateViewApi(
      currentProject.value.id,
      { ...form },
      (message) => void appendLine(message),
      (data) => {
        failed = data === 'error';
      },
      abortController.signal,
    );
    if (failed) {
      toastError($t('AbpProjectManagement.GenerateViewFailed'));
    } else {
      toastSuccess($t('AbpProjectManagement.GenerateViewSuccess'));
    }
  } catch (error) {
    if (!abortController.signal.aborted) {
      await appendLine(String(error));
      toastError($t('AbpProjectManagement.GenerateViewFailed'));
    }
  } finally {
    emit('change');
  }
}

const [Modal, modalApi] = useVbenModal<Partial<ProjectDto>>({
  class: 'w-[720px]',
  confirmText: $t('AbpProjectManagement.GenerateFrontendCode'),
  onCancel: () => {
    modalApi.close();
  },
  onConfirm: onSubmit,
  onOpenChange: (isOpen) => {
    if (!isOpen) {
      abortController?.abort();
      started.value = false;
      logs.value = [];
      return;
    }

    const project = getModalData<Partial<ProjectDto>>(modalApi);
    currentProject.value = project as ProjectDto;
    form.url = window.location.origin;
    form.module = '';
    form.entity = '';
    form.outputPath = '';
    form.force = true;
    started.value = false;
    logs.value = [];
    modalApi.setState({
      showConfirmButton: true,
      title: $t('AbpProjectManagement.GenerateFrontendCode'),
    });
  },
  showCancelButton: true,
  title: $t('AbpProjectManagement.GenerateFrontendCode'),
});
</script>

<template>
  <Modal>
    <div v-if="!started">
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
          <Input
            v-model:value="form.entity"
            allow-clear
            placeholder="Product"
          />
        </FormItem>
        <FormItem :label="$t('AbpProjectManagement.OutputPath')">
          <Input
            v-model:value="form.outputPath"
            allow-clear
            :placeholder="$t('AbpProjectManagement.DefaultOutputPath')"
          />
        </FormItem>
        <FormItem :label="$t('AbpProjectManagement.Force')">
          <Switch v-model:checked="form.force" />
        </FormItem>
      </Form>
    </div>
    <div
      v-else
      ref="logContainer"
      class="h-[420px] overflow-auto rounded bg-gray-900 p-3 font-mono text-xs leading-5 text-gray-100"
    >
      <div v-if="logs.length === 0" class="text-gray-400">
        {{ $t('AbpProjectManagement.NoData') }}
      </div>
      <div v-for="(line, index) in logs" :key="index">{{ line }}</div>
    </div>
  </Modal>
</template>
