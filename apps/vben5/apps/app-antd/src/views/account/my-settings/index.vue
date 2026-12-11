<script lang="ts" setup>
import type { BindItem } from '@abp/account';

import { defineAsyncComponent, ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { useRefresh } from '@vben/hooks';
import { $t } from '@vben/locales';

import { MySetting, useExternalLoginsApi } from '@abp/account';
import { useNotifications, useSettings } from '@abp/core';
import { Modal } from 'ant-design-vue';

defineOptions({
  name: 'Vben5AccountMySettings',
});

const { bindWorkWeixinApi, getExternalLoginsApi, removeExternalLoginApi } =
  useExternalLoginsApi();
const { refresh } = useRefresh();
const { toastSuccess } = useNotifications();
const { isTrue } = useSettings();

const [WechatWorkUserBindModal, weComBindModal] = useVbenModal({
  connectedComponent: defineAsyncComponent(async () => {
    const component = await import('@abp/wechat');
    return component.WechatWorkUserBinder;
  }),
});
const externalLogins = ref<BindItem[]>([]);

async function onBindWorkWeixin(code: string) {
  weComBindModal.setState({ submitting: true });
  try {
    await bindWorkWeixinApi({ code });
    weComBindModal.close();
    toastSuccess($t('AbpAccount.BindSuccessfully'));
    refresh();
  } finally {
    weComBindModal.setState({ submitting: false });
  }
}

async function onBindComfirm(_params: Record<string, any>) {
  toastSuccess($t('AbpAccount.BindSuccessfully'));
  window.close();
}

async function onRemoveBind(provider: string, key: string) {
  Modal.confirm({
    title: $t('AbpUi.AreYouSure'),
    centered: true,
    content: $t('AbpAccount.CancelBindWarningMessage'),
    async onOk() {
      await removeExternalLoginApi({
        loginProvider: provider,
        providerKey: key,
      });
      toastSuccess($t('AbpAccount.CancelBindSuccessfully'));
      refresh();
    },
  });
}

function onBind(provider: string) {
  switch (provider.toLocaleLowerCase()) {
    case 'workweixin': {
      weComBindModal.open();
      break;
    }
  }
}

async function onExternalLoginClick(provider: string, key?: string) {
  if (key) {
    await onRemoveBind(provider, key);
    return;
  }
  onBind(provider);
}

async function onInit() {
  const loginsRes = await getExternalLoginsApi();
  const logins = loginsRes.externalLogins.map<BindItem>((item) => {
    const userLogin = loginsRes.userLogins.find(
      (x) => x.loginProvider === item.name,
    );
    return {
      title: item.displayName,
      description: userLogin?.providerKey ?? $t('AbpAccount.UnBind'),
      buttons: [
        {
          title: userLogin?.providerKey
            ? $t('AbpAccount.CancelBind')
            : $t('AbpAccount.Bind'),
          type: 'link',
          click: () => onExternalLoginClick(item.name, userLogin?.providerKey),
        },
      ],
    };
  });
  externalLogins.value = logins;
}
</script>

<template>
  <Page auto-content-height>
    <MySetting
      :bind-items="externalLogins"
      :disable-passkey="!isTrue('Abp.Identity.Passkey.Enabled')"
      @on-bind-init="onInit"
      @on-confirm="onBindComfirm"
    />
    <WechatWorkUserBindModal @on-login="onBindWorkWeixin" />
  </Page>
</template>
