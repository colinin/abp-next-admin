<script setup lang="ts">
import type { FormInstance } from 'ant-design-vue';

import type {
  CreateProjectDto,
  ProjectDto,
  ProjectOptionDto,
  UpdateProjectDto,
} from '../../types/projects';
import type { TemplateDto, TemplateOptionDto } from '../../types/templates';

import { computed, reactive, ref, useTemplateRef } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { getModalData, useNotifications } from '@abp/core';
import { Empty, Form, Input, Select, Switch } from 'ant-design-vue';

import { useProjectsApi } from '../../api/useProjectsApi';
import { useTemplatesApi } from '../../api/useTemplatesApi';
import { RepositoryType } from '../../types/projects';
import { TemplateOptionType } from '../../types/templates';

defineOptions({
  name: 'ProjectEditorModal',
});

const emit = defineEmits<{
  (event: 'change'): void;
}>();

const FormItem = Form.Item;

type ProjectFormState = {
  name: string;
  packageIconUrl?: string;
  packageLicenseExpression?: string;
  packageProjectUrl?: string;
  repositoryType?: RepositoryType;
  repositoryUrl?: string;
  templateId?: string;
  version: string;
};

const { toastError, toastSuccess } = useNotifications();
const { createApi, getApi, updateApi } = useProjectsApi();
const { getPagedListApi: getTemplatesApi } = useTemplatesApi();

const formRef = useTemplateRef<FormInstance>('form');
const templates = ref<TemplateDto[]>([]);
const editingProject = ref<ProjectDto>();
const projectOptions = ref<ProjectOptionDto[]>([]);
const isEdit = ref(false);
const formState = reactive<ProjectFormState>(createDefaultFormState());
const optionTexts = reactive<Record<string, string>>({});
const optionBools = reactive<Record<string, boolean>>({});

const repositoryTypeOptions = [
  {
    label: $t('AbpProjectManagement.RepositoryType:Git'),
    value: RepositoryType.Git,
  },
  {
    label: $t('AbpProjectManagement.RepositoryType:Subversion'),
    value: RepositoryType.Subversion,
  },
];

const templateSelectOptions = computed(() => {
  const options = templates.value.map((item) => {
    return {
      label: item.displayName || item.name,
      value: item.id,
    };
  });
  const project = editingProject.value;
  if (project && !options.some((item) => item.value === project.templateId)) {
    options.push({
      label: project.templateDisplayName ?? project.templateName,
      value: project.templateId,
    });
  }
  return options;
});

/** 选中的模板选项；编辑旧项目而模板已禁用时，退化为项目自身的选项定义 */
const optionDefinitions = computed<TemplateOptionDto[]>(() => {
  const template = templates.value.find(
    (item) => item.id === formState.templateId,
  );
  if (template) {
    return [...template.options].sort((x, y) => x.sort - y.sort);
  }
  return projectOptions.value.map((option, index) => {
    return {
      defaultValue: option.value,
      id: option.key,
      key: option.key,
      optional: true,
      sort: index,
      type: TemplateOptionType.Input,
    };
  });
});

function createDefaultFormState(): ProjectFormState {
  return {
    name: '',
    packageIconUrl: '',
    packageLicenseExpression: '',
    packageProjectUrl: '',
    repositoryType: undefined,
    repositoryUrl: '',
    templateId: undefined,
    version: '1.0.0',
  };
}

const [Modal, modalApi] = useVbenModal<Partial<ProjectDto>>({
  class: 'w-[800px]',
  onCancel: () => {
    modalApi.close();
  },
  onConfirm: onSubmit,
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      await onInit();
      return;
    }
    resetForm();
  },
  title: $t('AbpProjectManagement.Projects:AddNew'),
});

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

function rebuildOptionValues(preset: ProjectOptionDto[] = []) {
  for (const key of Object.keys(optionTexts)) {
    delete optionTexts[key];
  }
  for (const key of Object.keys(optionBools)) {
    delete optionBools[key];
  }
  const presetMap = new Map(preset.map((item) => [item.key, item.value]));
  for (const option of optionDefinitions.value) {
    if (option.type === TemplateOptionType.Empty) {
      const presetValue = presetMap.get(option.key);
      optionBools[option.key] =
        presetValue === undefined
          ? option.defaultValue === 'true'
          : presetValue === 'true';
      continue;
    }
    optionTexts[option.key] =
      presetMap.get(option.key) ?? option.defaultValue ?? '';
  }
}

function onTemplateChange(value?: unknown) {
  formState.templateId = typeof value === 'string' ? value : undefined;
  rebuildOptionValues();
}

function applyProject(project: ProjectDto) {
  isEdit.value = true;
  editingProject.value = project;
  formState.name = project.name;
  formState.templateId = project.templateId;
  formState.version = project.version;
  formState.packageIconUrl = project.packageIconUrl ?? '';
  formState.packageProjectUrl = project.packageProjectUrl ?? '';
  formState.packageLicenseExpression = project.packageLicenseExpression ?? '';
  formState.repositoryType = project.repositoryType;
  formState.repositoryUrl = project.repositoryUrl ?? '';
  projectOptions.value = project.options ?? [];
  rebuildOptionValues(projectOptions.value);
}

function resetForm() {
  isEdit.value = false;
  editingProject.value = undefined;
  projectOptions.value = [];
  Object.assign(formState, createDefaultFormState());
  rebuildOptionValues();
  formRef.value?.clearValidate();
}

async function onInit() {
  const data = getModalData(modalApi);
  modalApi.setState({ loading: true });
  try {
    const { items } = await getTemplatesApi({
      enabled: true,
      maxResultCount: 100,
    });
    templates.value = items;
    if (data.id) {
      const project = await getApi(data.id);
      applyProject(project);
      modalApi.setState({
        title: `${$t('AbpProjectManagement.Projects')} - ${project.name}`,
      });
      return;
    }
    resetForm();
    modalApi.setState({
      title: $t('AbpProjectManagement.Projects:AddNew'),
    });
  } finally {
    modalApi.setState({ loading: false });
  }
}

function validateRequiredOptions(): boolean {
  for (const option of optionDefinitions.value) {
    if (option.optional) {
      continue;
    }
    const hasValue =
      option.type === TemplateOptionType.Empty
        ? optionBools[option.key] === true
        : Boolean(optionTexts[option.key]?.trim());
    if (!hasValue) {
      toastError(
        `${option.description ?? option.key}: ${$t('AbpProjectManagement.Required')}`,
      );
      return false;
    }
  }
  return true;
}

function getOptionPayload(): ProjectOptionDto[] {
  const options: ProjectOptionDto[] = [];
  for (const option of optionDefinitions.value) {
    if (option.type === TemplateOptionType.Empty) {
      options.push({
        key: option.key,
        value: optionBools[option.key] ? 'true' : 'false',
      });
      continue;
    }
    const value = optionTexts[option.key]?.trim();
    if (value) {
      options.push({ key: option.key, value });
    }
  }
  return options;
}

function getBasePayload() {
  return {
    options: getOptionPayload(),
    packageIconUrl: formState.packageIconUrl || undefined,
    packageLicenseExpression: formState.packageLicenseExpression || undefined,
    packageProjectUrl: formState.packageProjectUrl || undefined,
    repositoryType: formState.repositoryType,
    repositoryUrl: formState.repositoryUrl || undefined,
    version: formState.version,
  };
}

function toCreatePayload(): CreateProjectDto {
  return {
    ...getBasePayload(),
    name: formState.name,
    templateId: formState.templateId ?? '',
  };
}

function toUpdatePayload(): UpdateProjectDto {
  return {
    ...getBasePayload(),
  };
}

async function onSubmit() {
  try {
    await formRef.value?.validate();
  } catch {
    return;
  }
  if (!validateRequiredOptions()) {
    return;
  }
  modalApi.setState({ submitting: true });
  try {
    const project = editingProject.value;
    if (isEdit.value && project) {
      await updateApi(project.id, toUpdatePayload());
    } else {
      await createApi(toCreatePayload());
    }
    toastSuccess($t('AbpUi.SavedSuccessfully'));
    emit('change');
    await modalApi.close();
  } finally {
    modalApi.setState({ submitting: false });
  }
}
</script>

<template>
  <Modal>
    <Form
      ref="form"
      :label-col="{ span: 6 }"
      :model="formState"
      :wrapper-col="{ span: 18 }"
    >
      <FormItem
        name="name"
        required
        :label="$t('AbpProjectManagement.DisplayName:Name')"
        :rules="[{ required: true }]"
      >
        <Input
          v-model:value="formState.name"
          allow-clear
          autocomplete="off"
          :disabled="isEdit"
        />
      </FormItem>
      <FormItem
        name="templateId"
        required
        :label="$t('AbpProjectManagement.DisplayName:Template')"
        :rules="[{ required: true }]"
      >
        <Select
          v-model:value="formState.templateId"
          allow-clear
          :disabled="isEdit"
          :options="templateSelectOptions"
          @change="onTemplateChange"
        />
      </FormItem>
      <FormItem
        name="version"
        required
        :label="$t('AbpProjectManagement.DisplayName:Version')"
        :rules="[{ required: true }]"
      >
        <Input
          v-model:value="formState.version"
          allow-clear
          autocomplete="off"
        />
      </FormItem>
      <FormItem
        name="packageIconUrl"
        :label="$t('AbpProjectManagement.DisplayName:PackageIconUrl')"
      >
        <Input
          v-model:value="formState.packageIconUrl"
          allow-clear
          autocomplete="off"
        />
      </FormItem>
      <FormItem
        name="packageProjectUrl"
        :label="$t('AbpProjectManagement.DisplayName:PackageProjectUrl')"
      >
        <Input
          v-model:value="formState.packageProjectUrl"
          allow-clear
          autocomplete="off"
        />
      </FormItem>
      <FormItem
        name="packageLicenseExpression"
        :label="$t('AbpProjectManagement.DisplayName:PackageLicenseExpression')"
      >
        <Input
          v-model:value="formState.packageLicenseExpression"
          allow-clear
          autocomplete="off"
        />
      </FormItem>
      <FormItem
        name="repositoryType"
        :label="$t('AbpProjectManagement.DisplayName:RepositoryType')"
      >
        <Select
          v-model:value="formState.repositoryType"
          allow-clear
          :options="repositoryTypeOptions"
        />
      </FormItem>
      <FormItem
        name="repositoryUrl"
        :label="$t('AbpProjectManagement.DisplayName:RepositoryUrl')"
      >
        <Input
          v-model:value="formState.repositoryUrl"
          allow-clear
          autocomplete="off"
        />
      </FormItem>
      <div class="mb-2 mt-4 border-t pt-3">
        <h3 class="mb-3 text-base font-medium">
          {{ $t('AbpProjectManagement.ProjectOptions') }}
        </h3>
        <template v-if="optionDefinitions.length > 0">
          <FormItem
            v-for="option in optionDefinitions"
            :key="option.id"
            :label="option.description || option.key"
            :required="!option.optional"
          >
            <Select
              v-if="option.type === TemplateOptionType.Options"
              v-model:value="optionTexts[option.key]"
              :options="getChoiceOptions(option)"
              allow-clear
            />
            <Switch
              v-else-if="option.type === TemplateOptionType.Empty"
              v-model:checked="optionBools[option.key]"
            />
            <Input
              v-else
              v-model:value="optionTexts[option.key]"
              allow-clear
              autocomplete="off"
            />
          </FormItem>
        </template>
        <Empty v-else :description="$t('AbpProjectManagement.NoData')" />
      </div>
    </Form>
  </Modal>
</template>

<style scoped></style>
