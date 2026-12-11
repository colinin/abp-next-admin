<script lang="ts" setup>
import type { VxeGridProps } from '@abp/ui';

import type { IdentityUserPasskeyDto } from '../../types/passkeys';

import { h, onMounted, reactive, ref, watch } from 'vue';

import { $t } from '@vben/locales';

import { formatToDateTime, useNotifications } from '@abp/core';
import { useVbenVxeGrid } from '@abp/ui';
import { PlusOutlined } from '@ant-design/icons-vue';
import {
  browserSupportsWebAuthn,
  startRegistration,
} from '@simplewebauthn/browser';
import { Button, Card, Input, Modal, Tag } from 'ant-design-vue';

import { usePasskeysApi } from '../../api/usePasskeysApi';

defineOptions({
  name: 'PasskeySettings',
});

const { toastError, toastSuccess } = useNotifications();
const { deleteApi, getCreationOptionsApi, getListApi, registerApi, updateApi } =
  usePasskeysApi();

const passkeys = ref<IdentityUserPasskeyDto[]>([]);
const registering = ref(false);

const gridOptions = reactive<VxeGridProps<IdentityUserPasskeyDto>>({
  columns: [
    {
      align: 'left',
      field: 'name',
      minWidth: 160,
      slots: { default: 'name' },
      title: $t('AbpAccount.PasskeyName'),
    },
    {
      align: 'left',
      field: 'createdAt',
      formatter: ({ cellValue }) => formatToDateTime(cellValue),
      minWidth: 180,
      title: $t('AbpAccount.PasskeyCreatedAt'),
    },
    {
      align: 'left',
      field: 'transports',
      minWidth: 180,
      slots: { default: 'transports' },
      title: $t('AbpAccount.PasskeyTransports'),
    },
    {
      align: 'center',
      field: 'isBackedUp',
      slots: { default: 'isBackedUp' },
      title: $t('AbpAccount.PasskeyIsBackedUp'),
      width: 120,
    },
    {
      align: 'center',
      field: 'action',
      fixed: 'right',
      slots: { default: 'action' },
      title: $t('AbpUi.Actions'),
      width: 180,
    },
  ],
  keepSource: true,
  pagerConfig: {
    autoHidden: true,
  },
  toolbarConfig: {},
});

const [Grid, gridApi] = useVbenVxeGrid<IdentityUserPasskeyDto>({
  gridOptions,
});

watch(
  passkeys,
  (items) => {
    gridApi.setGridOptions({ data: items });
  },
  { immediate: true },
);

async function loadPasskeys() {
  const { items } = await getListApi();
  passkeys.value = items;
}

async function onAdd() {
  if (!browserSupportsWebAuthn()) {
    toastError($t('AbpAccount.PasskeyNotSupported'));
    return;
  }

  try {
    registering.value = true;

    const { optionsJson, state } = await getCreationOptionsApi();
    const credential = await startRegistration({
      optionsJSON: JSON.parse(optionsJson),
    });

    await registerApi({ credential, state });

    toastSuccess($t('AbpAccount.PasskeyAddedSuccessfully'));
    await loadPasskeys();
  } catch (error) {
    toastError(
      error instanceof Error
        ? error.message
        : $t('AbpAccount.PasskeyOperationFailed'),
    );
  } finally {
    registering.value = false;
  }
}

function onRename(passkey: IdentityUserPasskeyDto) {
  const name = ref(passkey.name ?? '');

  Modal.confirm({
    centered: true,
    content: () =>
      h(Input, {
        defaultValue: passkey.name,
        onChange: (event: Event) => {
          name.value = (event.target as HTMLInputElement).value;
        },
        placeholder: $t('AbpAccount.PasskeyName'),
      }),
    onOk: async () => {
      const newName = name.value.trim();
      if (!newName) {
        return Promise.reject(new Error($t('AbpAccount.PasskeyNameRequired')));
      }

      await updateApi(passkey.credentialId, { name: newName });
      toastSuccess($t('AbpAccount.PasskeyRenamedSuccessfully'));
      await loadPasskeys();
    },
    title: $t('AbpAccount.RenamePasskey'),
  });
}

function onDelete(passkey: IdentityUserPasskeyDto) {
  Modal.confirm({
    centered: true,
    content: $t('AbpAccount.PasskeyWillBeDeletedMessage', [
      passkey.name || passkey.credentialId,
    ]),
    onOk: async () => {
      await deleteApi(passkey.credentialId);
      toastSuccess($t('AbpAccount.PasskeyDeletedSuccessfully'));
      await loadPasskeys();
    },
    title: $t('AbpUi.AreYouSure'),
  });
}

onMounted(loadPasskeys);
</script>

<template>
  <Card :title="$t('AbpAccount.Passkeys')">
    <template #extra>
      <div class="flex gap-2">
        <Button
          :icon="h(PlusOutlined)"
          :loading="registering"
          type="primary"
          @click="onAdd"
        >
          {{ $t('AbpAccount.AddPasskey') }}
        </Button>
      </div>
    </template>
    <Grid>
      <template #name="{ row }">
        {{ row.name || '-' }}
      </template>
      <template #transports="{ row }">
        <div class="flex flex-wrap gap-1">
          <Tag v-for="transport in row.transports" :key="transport">
            {{ transport }}
          </Tag>
        </div>
      </template>
      <template #isBackedUp="{ row }">
        <Tag :color="row.isBackedUp ? 'green' : 'default'">
          {{ row.isBackedUp ? $t('AbpUi.Yes') : $t('AbpUi.No') }}
        </Tag>
      </template>
      <template #action="{ row }">
        <div class="flex justify-center gap-1">
          <Button size="small" type="link" @click="onRename(row)">
            {{ $t('AbpAccount.RenamePasskey') }}
          </Button>
          <Button danger size="small" type="link" @click="onDelete(row)">
            {{ $t('AbpUi.Delete') }}
          </Button>
        </div>
      </template>
    </Grid>
  </Card>
</template>

<style scoped></style>
