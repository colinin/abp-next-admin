<script lang="ts" setup>
import type { ProjectDto } from '../../types/projects';
import type { TemplateOptionDto } from '../../types/templates';

import { nextTick, reactive, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { getModalData, useNotifications } from '@abp/core';
import { Form, Input, Select, Switch } from 'ant-design-vue';

import { useProjectsApi } from '../../api/useProjectsApi';
import { useTemplatesApi } from '../../api/useTemplatesApi';
import { TemplateOptionType } from '../../types/templates';

defineOptions({
  name: 'ProjectBuildModal',
});

const emit = defineEmits<{
  (event: 'change'): void;
}>();

const FormItem = Form.Item;

const { toastError, toastSuccess } = useNotifications();
const { buildApi, getApi } = useProjectsApi();
const { getApi: getTemplateApi } = useTemplatesApi();

const project = ref<ProjectDto>();
const templateOptions = ref<TemplateOptionDto[]>([]);
const optionValues = reactive<Record<string, string>>({});
const optionBools = reactive<Record<string, boolean>>({});
const lines = ref<string[]>([]);
const started = ref(false);
const logContainer = ref<HTMLElement>();
let abortController: AbortController | undefined;

function getChoiceOptions(option: TemplateOptionDto) {
  return (option.choices ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      return {
        label: item,
        value: item,
      };
    });
}

function resetOptionValues() {
  for (const key of Object.keys(optionValues)) {
    delete optionValues[key];
  }
  for (const key of Object.keys(optionBools)) {
    delete optionBools[key];
  }

  const projectOptions = new Map(
    (project.value?.options ?? []).map((item) => [item.key, item.value]),
  );

  for (const option of templateOptions.value) {
    const preset = projectOptions.get(option.key);

    if (option.type === TemplateOptionType.Empty) {
      optionBools[option.key] =
        preset === undefined
          ? option.defaultValue === 'true'
          : preset === 'true';
      continue;
    }

    optionValues[option.key] = preset ?? option.defaultValue ?? '';
  }
}

function validateRequiredOptions(): boolean {
  for (const option of templateOptions.value) {
    if (option.optional) {
      continue;
    }

    const hasValue =
      option.type === TemplateOptionType.Empty
        ? optionBools[option.key] === true
        : Boolean(optionValues[option.key]?.trim());

    if (!hasValue) {
      toastError(
        `${option.description ?? option.key}: ${$t('AbpProjectManagement.Required')}`,
      );
      return false;
    }
  }
  return true;
}

function getParameters(): Record<string, string> {
  const parameters: Record<string, string> = {};

  for (const option of templateOptions.value) {
    parameters[option.key] =
      option.type === TemplateOptionType.Empty
        ? optionBools[option.key]
          ? 'true'
          : 'false'
        : (optionValues[option.key] ?? '');
  }

  return parameters;
}

async function appendLine(message: string) {
  lines.value.push(message);
  await nextTick();
  if (logContainer.value) {
    logContainer.value.scrollTop = logContainer.value.scrollHeight;
  }
}

async function load() {
  const data = getModalData<Partial<ProjectDto>>(modalApi);
  if (!data.id) {
    return;
  }

  modalApi.setState({ loading: true });
  try {
    const projectResult = await getApi(data.id);
    project.value = projectResult;

    const templateResult = await getTemplateApi(projectResult.templateId);
    templateOptions.value = [...(templateResult.options ?? [])].sort(
      (x, y) => x.sort - y.sort,
    );
    resetOptionValues();

    modalApi.setState({
      title: `${$t('AbpProjectManagement.Build')} - ${projectResult.name}`,
    });
  } finally {
    modalApi.setState({ loading: false });
  }
}

async function onBuild() {
  const current = project.value;
  if (!current || !validateRequiredOptions()) {
    return;
  }

  lines.value = [];
  started.value = true;
  abortController = new AbortController();

  modalApi.setState({
    showConfirmButton: false,
    title: $t('AbpProjectManagement.BuildLogs'),
  });

  let failed = false;

  try {
    await buildApi(
      current.id,
      {
        parameters: getParameters(),
      },
      (message) => void appendLine(message),
      (status) => {
        failed = status === '10' || status === 'error';
      },
      abortController.signal,
    );

    if (failed) {
      toastError($t('AbpProjectManagement.BuildFailed'));
    } else {
      toastSuccess($t('AbpProjectManagement.BuildSuccess'));
    }
  } catch (error) {
    if (!abortController.signal.aborted) {
      await appendLine(String(error));
      toastError($t('AbpProjectManagement.BuildFailed'));
    }
  } finally {
    emit('change');
  }
}

const [Modal, modalApi] = useVbenModal<Partial<ProjectDto>>({
  class: 'w-[720px]',
  confirmText: $t('AbpProjectManagement.Build'),
  onCancel: () => {
    modalApi.close();
  },
  onConfirm: onBuild,
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      abortController?.abort();
      project.value = undefined;
      templateOptions.value = [];
      lines.value = [];
      started.value = false;
      return;
    }

    modalApi.setState({
      showConfirmButton: true,
      title: $t('AbpProjectManagement.Build'),
    });
    await load();
  },
  showCancelButton: true,
  title: $t('AbpProjectManagement.Build'),
});
</script>

<template>
  <Modal>
    <div v-if="!started">
      <Form v-if="templateOptions.length > 0" layout="vertical">
        <FormItem
          v-for="option in templateOptions"
          :key="option.id"
          :label="option.key"
          :extra="option.description"
          :required="!option.optional"
        >
          <Select
            v-if="option.type === TemplateOptionType.Options"
            v-model:value="optionValues[option.key]"
            :options="getChoiceOptions(option)"
            allow-clear
          />
          <Switch
            v-else-if="option.type === TemplateOptionType.Empty"
            v-model:checked="optionBools[option.key]"
          />
          <Input
            v-else
            v-model:value="optionValues[option.key]"
            allow-clear
            autocomplete="off"
          />
        </FormItem>
      </Form>
      <div v-else class="py-6 text-center text-gray-500">
        {{ $t('AbpProjectManagement.NoData') }}
      </div>
    </div>
    <div
      v-else
      ref="logContainer"
      class="h-[420px] overflow-auto rounded bg-gray-900 p-3 font-mono text-xs leading-5 text-gray-100"
    >
      <div v-if="lines.length === 0" class="text-gray-400">
        {{ $t('AbpProjectManagement.NoData') }}
      </div>
      <div v-for="(line, index) in lines" :key="index">{{ line }}</div>
    </div>
  </Modal>
</template>
