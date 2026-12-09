<script setup lang="ts">
import type { VxeGridPropTypes } from '@abp/ui';

import type { ActionItem, VbenFormProps } from '@vben/common-ui';

import type { ProjectDto } from '../../types/projects';

import { computed, reactive } from 'vue';

import { globalShareState, useVbenDrawer, useVbenModal } from '@vben/common-ui';
import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';

import { useAbpDataTable } from '@abp/components/crud/table';
import { formatToDateTime } from '@abp/core';
import { Tag } from 'ant-design-vue';

import { useProjectsApi } from '../../api/useProjectsApi';
import { useTemplatesApi } from '../../api/useTemplatesApi';
import { AbpProjectManagementPermissions } from '../../constants/permissions';
import { BuildStatus } from '../../types/projects';
import { saveBlob } from '../../utils/download';
import ProjectBuildModal from './ProjectBuildModal.vue';
import ProjectDetailDrawer from './ProjectDetailDrawer.vue';
import ProjectEditorModal from './ProjectEditorModal.vue';
import ProjectGenerateViewModal from './ProjectGenerateViewModal.vue';
import ProjectOptionsDrawer from './ProjectOptionsDrawer.vue';

defineOptions({
  name: 'ProjectTable',
});

const BuildOutlined = createIconifyIcon('ant-design:build-outlined');
const DetailsOutlined = createIconifyIcon('ant-design:file-text-outlined');
const DownloadOutlined = createIconifyIcon('ant-design:download-outlined');
const GenerateOutlined = createIconifyIcon('ant-design:code-outlined');
const PlusOutlined = createIconifyIcon('ant-design:plus-outlined');
const SettingOutlined = createIconifyIcon('ant-design:setting-outlined');
const ButtonComponent = computed(
  () => globalShareState.getComponents()?.Button,
);

const { deleteApi, downloadApi, getPagedListApi } = useProjectsApi();
const { getPagedListApi: getTemplatesApi } = useTemplatesApi();

const formOptions: VbenFormProps = {
  collapsed: false,
  resetButtonOptions: {
    show: false,
  },
  schema: [
    {
      component: 'Input',
      componentProps: {
        allowClear: true,
        autocomplete: 'off',
      },
      fieldName: 'filter',
      formItemClass: 'col-span-2 items-baseline',
      label: $t('AbpUi.Search'),
    },
    {
      component: 'ApiSelect',
      componentProps: {
        allowClear: true,
        api: getTemplatesApi,
        afterFetch: (response: {
          items?: Array<{ displayName: string; id: string }>;
        }) =>
          (response.items ?? []).map((item) => ({
            label: item.displayName,
            value: item.id,
          })),
        params: {
          enabled: true,
          maxResultCount: 100,
        },
      },
      fieldName: 'templateId',
      label: $t('AbpProjectManagement.DisplayName:Template'),
    },
  ],
  showCollapseButton: false,
  submitOnEnter: true,
};

const columns = reactive<VxeGridPropTypes.Columns<ProjectDto>>([
  {
    align: 'left',
    field: 'name',
    minWidth: 120,
    sortable: true,
    title: $t('AbpProjectManagement.DisplayName:Name'),
  },
  {
    align: 'left',
    field: 'templateName',
    minWidth: 150,
    slots: { default: 'template' },
    title: $t('AbpProjectManagement.DisplayName:Template'),
  },
  {
    align: 'left',
    field: 'version',
    minWidth: 100,
    title: $t('AbpProjectManagement.DisplayName:Version'),
  },
  {
    align: 'center',
    field: 'status',
    slots: { default: 'status' },
    title: $t('AbpProjectManagement.DisplayName:Status'),
    width: 120,
  },
  {
    align: 'left',
    field: 'buildTime',
    slots: { default: 'buildTime' },
    title: $t('AbpProjectManagement.DisplayName:BuildTime'),
    width: 180,
  },
]);

function getStatusInfo(status: BuildStatus) {
  switch (status) {
    case BuildStatus.Building: {
      return {
        color: 'processing',
        label: $t('AbpProjectManagement.BuildStatus:Building'),
      };
    }
    case BuildStatus.Failed: {
      return {
        color: 'error',
        label: $t('AbpProjectManagement.BuildStatus:Failed'),
      };
    }
    case BuildStatus.Successed: {
      return {
        color: 'success',
        label: $t('AbpProjectManagement.BuildStatus:Successed'),
      };
    }
    default: {
      return {
        color: 'default',
        label: $t('AbpProjectManagement.BuildStatus:Created'),
      };
    }
  }
}

const [ProjectEditorModalWrapper, projectEditorApi] = useVbenModal<
  Partial<ProjectDto>
>({
  connectedComponent: ProjectEditorModal,
});

const [ProjectDetailDrawerWrapper, projectDetailApi] = useVbenDrawer<
  Partial<ProjectDto>
>({
  connectedComponent: ProjectDetailDrawer,
});

const [ProjectBuildModalWrapper, projectBuildApi] = useVbenModal<
  Partial<ProjectDto>
>({
  connectedComponent: ProjectBuildModal,
});

const [ProjectGenerateViewModalWrapper, projectGenerateViewApi] = useVbenModal<
  Partial<ProjectDto>
>({
  connectedComponent: ProjectGenerateViewModal,
});

const [ProjectOptionsDrawerWrapper, projectOptionsApi] = useVbenDrawer<
  Partial<ProjectDto>
>({
  connectedComponent: ProjectOptionsDrawer,
});

function onOpenOptions(row: ProjectDto) {
  projectOptionsApi.setData(row);
  projectOptionsApi.open();
}

function openEditor(row?: ProjectDto) {
  projectEditorApi.setData(row ?? {});
  projectEditorApi.open();
}

function onOpenDetail(row: ProjectDto) {
  projectDetailApi.setData(row);
  projectDetailApi.open();
}

function onOpenBuild(row: ProjectDto) {
  projectBuildApi.setData(row);
  projectBuildApi.open();
}

function onOpenGenerateView(row: ProjectDto) {
  projectGenerateViewApi.setData(row);
  projectGenerateViewApi.open();
}

async function onDownload(row: ProjectDto) {
  tableApi.setLoading(true);
  try {
    const blob = await downloadApi(row.id);
    saveBlob(blob, `${row.name}.zip`);
  } finally {
    tableApi.setLoading(false);
  }
}

function getActions(row: ProjectDto): ActionItem[] {
  return [
    {
      icon: DetailsOutlined,
      key: 'details',
      onClick: () => onOpenDetail(row),
      text: $t('AbpProjectManagement.Details'),
    },
  ];
}

function getDropdownActions(row: ProjectDto): ActionItem[] {
  const actions: ActionItem[] = [];

  if (row.canBuild !== false && row.status !== BuildStatus.Building) {
    actions.push({
      auth: AbpProjectManagementPermissions.Projects.Build,
      icon: BuildOutlined,
      key: 'build',
      onClick: () => {
        void onOpenBuild(row);
      },
      text: $t('AbpProjectManagement.Build'),
    });
  }

  actions.push(
    {
      auth: AbpProjectManagementPermissions.Projects.Download,
      icon: DownloadOutlined,
      key: 'download',
      onClick: () => {
        void onDownload(row);
      },
      text: $t('AbpProjectManagement.Download'),
    },
    {
      auth: AbpProjectManagementPermissions.Projects.Update,
      icon: SettingOutlined,
      key: 'options',
      onClick: () => onOpenOptions(row),
      text: $t('AbpProjectManagement.ProjectOptions'),
    },
    {
      auth: AbpProjectManagementPermissions.Projects.GenerateView,
      icon: GenerateOutlined,
      key: 'generate-view',
      onClick: () => onOpenGenerateView(row),
      text: $t('AbpProjectManagement.GenerateFrontendCode'),
    },
  );

  return actions;
}

const [Table, tableApi] = useAbpDataTable<ProjectDto>({
  actionColumn: {
    title: $t('AbpUi.Actions'),
    width: 250,
  },
  actions: getActions,
  delete: (dto) => deleteApi(dto.id),
  deleteAuth: AbpProjectManagementPermissions.Projects.Delete,
  deleteWarnMessage: (row) =>
    $t('AbpUi.ItemWillBeDeletedMessageWithFormat', [row.name]),
  dropdownActions: getDropdownActions,
  edit: (row) => openEditor(row),
  editAuth: AbpProjectManagementPermissions.Projects.Update,
  formOptions,
  gridOptions: {
    columns,
    height: 'auto',
    keepSource: true,
    toolbarConfig: {
      refresh: true,
      refreshOptions: {
        code: 'query',
      },
    },
  },
  load: async ({ pager, searchValues, sortable }) =>
    await getPagedListApi({
      maxResultCount: pager.maxResultCount,
      skipCount: pager.skipCount,
      sorting: sortable?.sorting,
      ...searchValues,
    }),
});

async function onChanged() {
  await tableApi.refresh();
}
</script>

<template>
  <Table :table-title="$t('AbpProjectManagement.Projects')">
    <template #toolbar-tools>
      <component
        v-access:code="[AbpProjectManagementPermissions.Projects.Create]"
        :is="ButtonComponent"
        type="primary"
        @click="openEditor()"
      >
        <PlusOutlined />
        {{ $t('AbpProjectManagement.Projects:AddNew') }}
      </component>
    </template>
    <template #template="{ row }">
      {{ row.templateDisplayName ?? row.templateName }}
    </template>
    <template #status="{ row }">
      <Tag :color="getStatusInfo(row.status).color">
        {{ getStatusInfo(row.status).label }}
      </Tag>
    </template>
    <template #buildTime="{ row }">
      {{ row.buildTime ? formatToDateTime(row.buildTime) : '' }}
    </template>
  </Table>
  <ProjectEditorModalWrapper @change="onChanged" />
  <ProjectDetailDrawerWrapper @change="onChanged" />
  <ProjectBuildModalWrapper @change="onChanged" />
  <ProjectGenerateViewModalWrapper @change="onChanged" />
  <ProjectOptionsDrawerWrapper @change="onChanged" />
</template>

<style scoped></style>
