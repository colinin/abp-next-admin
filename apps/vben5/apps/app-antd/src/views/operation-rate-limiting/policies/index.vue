<script lang="ts" setup>
import { Page } from '@vben/common-ui';

import { OperationRateLimitingPolicyTable } from '@abp/operation-rate-limiting';

defineOptions({
  name: 'Vben5OperationRateLimitingPolicies',
});
</script>

<template>
  <Page>
    <OperationRateLimitingPolicyTable />
  </Page>
</template>
