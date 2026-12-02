<script lang="ts" setup>
import type { ProjectDto } from '../../types/projects';

import { nextTick, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { getModalData, useNotifications } from '@abp/core';

import { useProjectsApi } from '../../api/useProjectsApi';

defineOptions({
  name: 'ProjectBuildModal',
});

const emit = defineEmits<{
  (event: 'change'): void;
}>();

const { toastError, toastSuccess } = useNotifications();
const { buildApi } = useProjectsApi();

const lines = ref<string[]>([]);
const logContainer = ref<HTMLElement>();
let abortController: AbortController | undefined;

async function appendLine(message: string) {
  lines.value.push(message);
  await nextTick();
  if (logContainer.value) {
    logContainer.value.scrollTop = logContainer.value.scrollHeight;
  }
}

const [Modal, modalApi] = useVbenModal<Partial<ProjectDto>>({
  class: 'w-[760px]',
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      abortController?.abort();
      return;
    }

    const project = getModalData<Partial<ProjectDto>>(modalApi);
    if (!project?.id) {
      return;
    }

    lines.value = [];
    abortController = new AbortController();
    let failed = false;

    try {
      await buildApi(
        project.id,
        (message) => void appendLine(message),
        (status) => {
          failed = status === '10';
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
  },
  showCancelButton: true,
  showConfirmButton: false,
  title: $t('AbpProjectManagement.BuildLogs'),
});
</script>

<template>
  <Modal>
    <div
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
