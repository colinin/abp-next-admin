<script setup lang="ts">
import type {
  ProjectBuildLogDto,
  ProjectDto,
  ProjectItemDto,
} from '../../types/projects';

import { computed, ref } from 'vue';

import { useVbenDrawer, useVbenModal } from '@vben/common-ui';
import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';

import { formatToDateTime, getModalData } from '@abp/core';
import { PropertyTable } from '@abp/ui';
import {
  Button,
  Descriptions,
  DescriptionsItem,
  Empty,
  List,
  ListItem,
  Tabs,
  Tag,
} from 'ant-design-vue';

import { useProjectsApi } from '../../api/useProjectsApi';
import { AbpProjectManagementPermissions } from '../../constants/permissions';
import { BuildStatus, RepositoryType } from '../../types/projects';
import { saveBlob } from '../../utils/download';
import ProjectBuildModal from './ProjectBuildModal.vue';

defineOptions({
  name: 'ProjectDetailDrawer',
});

const emit = defineEmits<{
  (event: 'change'): void;
}>();

const FileOutlined = createIconifyIcon('ant-design:file-outlined');
const FolderOutlined = createIconifyIcon('ant-design:folder-outlined');
const TabPane = Tabs.TabPane;

const { downloadApi, getApi, getBuildLogsApi, getItemsApi } = useProjectsApi();

const project = ref<ProjectDto>();
const buildLogs = ref<ProjectBuildLogDto[]>([]);
const outputItems = ref<ProjectItemDto[]>([]);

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
  class: 'w-[800px]',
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
function getLogLevelTitle(level: number): string {
  switch (level) {
    case 0:
      return 'Trace';
    case 1:
      return 'Debug';
    case 2:
      return 'Information';
    case 3:
      return 'Warning';
    case 4:
      return 'Error';
    case 5:
      return 'Critical';
    default:
      return 'None';
  }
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

const [ProjectBuildModalWrapper, projectBuildApi] = useVbenModal<
  Partial<ProjectDto>
>({
  connectedComponent: ProjectBuildModal,
});

async function onBuildChanged() {
  await onRefresh();
  emit('change');
}

async function onBuild() {
  const current = project.value;
  if (!current) {
    return;
  }

  projectBuildApi.setData(current);
  projectBuildApi.open();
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
      <Tabs default-active-key="basic" size="small">
        <TabPane
          key="basic"
          :tab="$t('AbpProjectManagement.BasicInfo')"
          force-render
        >
          <Descriptions
            bordered
            :column="1"
            :label-style="{ minWidth: '140px' }"
            size="small"
          >
            <DescriptionsItem
              :label="$t('AbpProjectManagement.DisplayName:Name')"
            >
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
        </TabPane>

        <TabPane
          key="options"
          :tab="$t('AbpProjectManagement.ProjectOptions')"
          force-render
        >
          <PropertyTable :data="projectOptionMap" disabled />
        </TabPane>

        <TabPane
          key="logs"
          :tab="$t('AbpProjectManagement.BuildLogs')"
          force-render
        >
          <Empty
            v-if="buildLogs.length === 0"
            :description="$t('AbpProjectManagement.NoData')"
          />
          <List v-else bordered size="small" :data-source="buildLogs">
            <template #renderItem="{ item }">
              <ListItem>
                <div class="flex flex-row items-start gap-2">
                  <Tag :color="getLogLevelColor(item.level)">
                    {{ getLogLevelTitle(item.level) }}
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
        </TabPane>

        <TabPane
          key="items"
          :tab="$t('AbpProjectManagement.OutputItems')"
          force-render
        >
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
        </TabPane>
      </Tabs>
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
          v-if="project && project.canBuild !== false"
          v-access:code="[AbpProjectManagementPermissions.Projects.Build]"
          type="primary"
          @click="onBuild"
        >
          {{ $t('AbpProjectManagement.Build') }}
        </Button>
      </div>
    </template>
  </Drawer>
  <ProjectBuildModalWrapper @change="onBuildChanged" />
</template>

<style scoped></style>
