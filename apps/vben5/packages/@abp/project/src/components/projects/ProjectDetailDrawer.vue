<script setup lang="ts">
import type {
  ProjectBuildLogDto,
  ProjectDto,
  ProjectItemDto,
} from '../../types/projects';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';

import { formatToDateTime, getModalData, useNotifications } from '@abp/core';
import { PropertyTable } from '@abp/ui';
import {
  Button,
  Descriptions,
  DescriptionsItem,
  Empty,
  List,
  ListItem,
  Tag,
} from 'ant-design-vue';

import { useProjectsApi } from '../../api/useProjectsApi';
import { AbpProjectManagementPermissions } from '../../constants/permissions';
import { BuildStatus, RepositoryType } from '../../types/projects';
import { saveBlob } from '../../utils/download';

defineOptions({
  name: 'ProjectDetailDrawer',
});

const emit = defineEmits<{
  (event: 'change'): void;
}>();

const FileOutlined = createIconifyIcon('ant-design:file-outlined');
const FolderOutlined = createIconifyIcon('ant-design:folder-outlined');

const { toastError, toastSuccess } = useNotifications();
const { buildApi, downloadApi, getApi, getBuildLogsApi, getItemsApi } =
  useProjectsApi();

const project = ref<ProjectDto>();
const buildLogs = ref<ProjectBuildLogDto[]>([]);
const outputItems = ref<ProjectItemDto[]>([]);
const building = ref(false);

const statusInfo = computed(() => {
  switch (project.value?.status) {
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
});

const projectOptionMap = computed<Record<string, string>>(() => {
  const result: Record<string, string> = {};
  for (const option of project.value?.options ?? []) {
    result[option.key] = option.value ?? '';
  }
  return result;
});

const [Drawer, drawerApi] = useVbenDrawer<Partial<ProjectDto>>({
  class: 'w-[720px]',
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      await onInit();
      return;
    }
    resetState();
  },
  showCancelButton: false,
  showConfirmButton: false,
  title: $t('AbpProjectManagement.Details'),
});

function getLogLevelColor(level: number): string {
  if (level >= 4) {
    return 'error';
  }
  if (level === 3) {
    return 'warning';
  }
  if (level === 2) {
    return 'processing';
  }
  return 'default';
}

function resetState() {
  project.value = undefined;
  buildLogs.value = [];
  outputItems.value = [];
}

async function loadDetail(id: string): Promise<ProjectDto> {
  const [projectResult, logResult, itemResult] = await Promise.all([
    getApi(id),
    getBuildLogsApi(id),
    getItemsApi(id),
  ]);
  project.value = projectResult;
  buildLogs.value = logResult.items;
  outputItems.value = itemResult.items;
  return projectResult;
}

async function onInit() {
  const data = getModalData(drawerApi);
  if (!data.id) {
    return;
  }
  drawerApi.setState({
    loading: true,
    title: $t('AbpProjectManagement.Details'),
  });
  try {
    const projectResult = await loadDetail(data.id);
    drawerApi.setState({
      title: `${$t('AbpProjectManagement.Details')} - ${projectResult.name}`,
    });
  } finally {
    drawerApi.setState({ loading: false });
  }
}

async function onRefresh() {
  const data = getModalData(drawerApi);
  if (!data.id) {
    return;
  }
  drawerApi.setState({ loading: true });
  try {
    await loadDetail(data.id);
  } finally {
    drawerApi.setState({ loading: false });
  }
}

async function onBuild() {
  const current = project.value;
  if (!current) {
    return;
  }
  building.value = true;
  try {
    await buildApi(current.id, (message) => {
      buildLogs.value.push({
        creationTime: new Date().toISOString(),
        id: buildLogs.value.length + 1,
        level: 2,
        message,
        projectId: current.id,
      });
    });
    toastSuccess($t('AbpProjectManagement.BuildSuccess'));
    await onRefresh();
    emit('change');
  } catch (error) {
    toastError($t('AbpProjectManagement.BuildFailed'));
  } finally {
    building.value = false;
  }
}

async function onDownload() {
  const current = project.value;
  if (!current) {
    return;
  }
  drawerApi.setState({ loading: true });
  try {
    const blob = await downloadApi(current.id);
    saveBlob(blob, `${current.name}.zip`);
  } finally {
    drawerApi.setState({ loading: false });
  }
}
</script>

<template>
  <Drawer>
    <template v-if="project">
      <Descriptions
        bordered
        :column="1"
        :label-style="{ minWidth: '140px' }"
        size="small"
      >
        <DescriptionsItem :label="$t('AbpProjectManagement.DisplayName:Name')">
          {{ project.name }}
        </DescriptionsItem>
        <DescriptionsItem
          :label="$t('AbpProjectManagement.DisplayName:Template')"
        >
          {{ project.templateDisplayName ?? project.templateName }}
        </DescriptionsItem>
        <DescriptionsItem
          :label="$t('AbpProjectManagement.DisplayName:Version')"
        >
          {{ project.version }}
        </DescriptionsItem>
        <DescriptionsItem
          :label="$t('AbpProjectManagement.DisplayName:Status')"
        >
          <Tag :color="statusInfo.color">{{ statusInfo.label }}</Tag>
        </DescriptionsItem>
        <DescriptionsItem
          :label="$t('AbpProjectManagement.DisplayName:BuildTime')"
        >
          {{ project.buildTime ? formatToDateTime(project.buildTime) : '' }}
        </DescriptionsItem>
        <DescriptionsItem
          v-if="project.buildError"
          :label="$t('AbpProjectManagement.DisplayName:BuildError')"
        >
          <pre class="max-w-full whitespace-pre-wrap break-all text-xs">{{
            project.buildError
          }}</pre>
        </DescriptionsItem>
        <DescriptionsItem
          v-if="project.packageIconUrl"
          :label="$t('AbpProjectManagement.DisplayName:PackageIconUrl')"
        >
          {{ project.packageIconUrl }}
        </DescriptionsItem>
        <DescriptionsItem
          v-if="project.packageProjectUrl"
          :label="$t('AbpProjectManagement.DisplayName:PackageProjectUrl')"
        >
          {{ project.packageProjectUrl }}
        </DescriptionsItem>
        <DescriptionsItem
          v-if="project.packageLicenseExpression"
          :label="
            $t('AbpProjectManagement.DisplayName:PackageLicenseExpression')
          "
        >
          {{ project.packageLicenseExpression }}
        </DescriptionsItem>
        <DescriptionsItem
          v-if="project.repositoryType !== undefined"
          :label="$t('AbpProjectManagement.DisplayName:RepositoryType')"
        >
          {{
            project.repositoryType === RepositoryType.Git
              ? $t('AbpProjectManagement.RepositoryType:Git')
              : $t('AbpProjectManagement.RepositoryType:Subversion')
          }}
        </DescriptionsItem>
        <DescriptionsItem
          v-if="project.repositoryUrl"
          :label="$t('AbpProjectManagement.DisplayName:RepositoryUrl')"
        >
          {{ project.repositoryUrl }}
        </DescriptionsItem>
      </Descriptions>

      <div class="mt-4">
        <h3 class="mb-2 text-base font-medium">
          {{ $t('AbpProjectManagement.ProjectOptions') }}
        </h3>
        <PropertyTable :data="projectOptionMap" disabled />
      </div>

      <div class="mt-4">
        <h3 class="mb-2 text-base font-medium">
          {{ $t('AbpProjectManagement.BuildLogs') }}
        </h3>
        <Empty
          v-if="buildLogs.length === 0"
          :description="$t('AbpProjectManagement.NoData')"
        />
        <List v-else bordered size="small" :data-source="buildLogs">
          <template #renderItem="{ item }">
            <ListItem>
              <div class="flex flex-row items-start gap-2">
                <Tag :color="getLogLevelColor(item.level)">
                  {{ item.level }}
                </Tag>
                <div class="flex flex-1 flex-col gap-1">
                  <span class="whitespace-pre-wrap break-all">{{
                    item.message
                  }}</span>
                  <span class="text-xs text-gray-400">{{
                    formatToDateTime(item.creationTime)
                  }}</span>
                </div>
              </div>
            </ListItem>
          </template>
        </List>
      </div>

      <div class="mt-4">
        <h3 class="mb-2 text-base font-medium">
          {{ $t('AbpProjectManagement.OutputItems') }}
        </h3>
        <Empty
          v-if="outputItems.length === 0"
          :description="$t('AbpProjectManagement.NoData')"
        />
        <List v-else bordered size="small" :data-source="outputItems">
          <template #renderItem="{ item }">
            <ListItem>
              <div class="flex flex-row items-center gap-2">
                <FolderOutlined v-if="item.isFolder" />
                <FileOutlined v-else />
                <span class="break-all">{{ item.path || item.name }}</span>
              </div>
            </ListItem>
          </template>
        </List>
      </div>
    </template>
    <Empty v-else :description="$t('AbpProjectManagement.NoData')" />

    <template #footer>
      <div class="flex w-full flex-row justify-end gap-2">
        <Button
          v-access:code="[AbpProjectManagementPermissions.Projects.Download]"
          @click="onDownload"
        >
          {{ $t('AbpProjectManagement.Download') }}
        </Button>
        <Button
          v-access:code="[AbpProjectManagementPermissions.Projects.Build]"
          :loading="building"
          type="primary"
          @click="onBuild"
        >
          {{ $t('AbpProjectManagement.Build') }}
        </Button>
      </div>
    </template>
  </Drawer>
</template>

<style scoped></style>
